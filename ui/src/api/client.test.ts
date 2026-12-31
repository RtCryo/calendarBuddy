import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { browser } from '../auth/browser'
import { currentToken, resetSession } from '../auth/session'
import { fakeAuth, grant, signIn } from '../test-utils'
import { api } from './client'

const replace = vi.spyOn(browser, 'replace')
const reload = vi.spyOn(browser, 'reload')

beforeEach(() => {
  replace.mockReset().mockImplementation(() => undefined)
  reload.mockReset().mockImplementation(() => undefined)
  signIn('first')
})
afterEach(() => { resetSession(); vi.unstubAllGlobals(); vi.useRealTimers(); window.history.replaceState({}, '', '/') })

type Seen = { authorization: string; data: unknown }

/** An API that accepts only the named tokens. */
function apiAccepting(...accepted: string[]) {
  const seen: Seen[] = []
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const authorization = String(config.headers.Authorization)
    seen.push({ authorization, data: config.data })
    const status = accepted.some(token => authorization === `Bearer ${token}`) ? 200 : 401
    const response = { data: {}, status, statusText: '', headers: {}, config }
    if (status === 401) throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response)
    return response
  }
  return { adapter, seen }
}

it('attaches the token held in memory', async () => {
  const { adapter, seen } = apiAccepting('first')
  await api.get('/family-members', { adapter })
  expect(seen[0].authorization).toBe('Bearer first')
})

it('renews once for requests that get 401 together and repeats each once, with its body', async () => {
  const auth = fakeAuth(grant('second'))
  const { adapter, seen } = apiAccepting('second')
  await Promise.all(Array.from({ length: 10 }, (_, title) => api.post('/appointments', { title }, { adapter })))
  expect(auth).toHaveBeenCalledTimes(1)
  expect(auth.mock.calls[0]).toMatchObject(['/api/auth/refresh', { method: 'POST', credentials: 'same-origin' }])
  expect(seen).toHaveLength(20)
  const repeated = seen.filter(request => request.authorization === 'Bearer second')
  expect(repeated.map(request => JSON.parse(String(request.data)).title).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
})

it('does not renew again for a 401 that arrives after the token was replaced', async () => {
  const auth = fakeAuth(grant('second'), grant('third'))
  const { adapter, seen } = apiAccepting('second')
  let release = () => {}
  const late = new Promise<void>(resolve => { release = resolve })
  let first = true
  const slow = api.get('/account', { adapter: async config => {
    if (first) { first = false; await late }
    return adapter(config)
  } })
  await api.get('/family-members', { adapter })
  release()
  await slow
  expect(auth).toHaveBeenCalledTimes(1)
  expect(seen.at(-1)!.authorization).toBe('Bearer second')
})

it('shows a second 401 as an error and does not redirect', async () => {
  const auth = fakeAuth(grant('second'))
  const { adapter, seen } = apiAccepting()
  await expect(api.get('/account', { adapter })).rejects.toThrow('Unauthorized')
  expect(seen).toHaveLength(2)
  expect(auth).toHaveBeenCalledTimes(1)
  expect(replace).not.toHaveBeenCalled()
  expect(currentToken()).toBe('second')
})

it('keeps the sign-in and reports the error while authBuddy does not answer', async () => {
  fakeAuth('offline')
  const { adapter, seen } = apiAccepting()
  await expect(api.get('/account', { adapter })).rejects.toThrow('Unauthorized')
  expect(seen).toHaveLength(1)
  expect(currentToken()).toBe('first')
  expect(replace).not.toHaveBeenCalled()
})

it('discards the session and leads to sign-in when the renewal is refused, returning to the page', async () => {
  window.history.replaceState({}, '', '/calendar?view=week')
  fakeAuth(401)
  const { adapter, seen } = apiAccepting()
  await expect(api.get('/account', { adapter })).rejects.toThrow('Unauthorized')
  expect(currentToken()).toBeNull()
  await vi.waitFor(() => expect(replace).toHaveBeenCalledTimes(1))
  expect(JSON.parse(sessionStorage.getItem('calendarbuddy.sign-in')!).returnPath).toBe('/calendar?view=week')
  await expect(api.get('/account', { adapter })).rejects.toThrow('Not signed in')
  expect(seen).toHaveLength(1)
})

it('loads the page again for another account and sends nothing with its token', async () => {
  fakeAuth(grant('other', 'account-2'))
  const { adapter, seen } = apiAccepting('other')
  let settled = false
  const done = () => { settled = true }
  void api.post('/appointments', { title: 'Mine' }, { adapter }).then(done, done)
  await vi.waitFor(() => expect(reload).toHaveBeenCalled())
  void api.get('/account', { adapter }).then(done, done)
  await new Promise(resolve => setTimeout(resolve, 20))
  expect(settled).toBe(false)
  expect(reload).toHaveBeenCalledTimes(1)
  expect(seen.map(request => request.authorization)).toEqual(['Bearer first'])
  expect(currentToken()).toBeNull()
})

it('renews an expired token before it sends a request', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  const auth = fakeAuth(grant('second'))
  const { adapter, seen } = apiAccepting('second')
  // As after a sleep, during which the monotonic clock stood still.
  vi.setSystemTime(Date.now() + 3_600_000)
  await api.get('/account', { adapter })
  expect(auth).toHaveBeenCalledTimes(1)
  expect(seen.map(request => request.authorization)).toEqual(['Bearer second'])
})
