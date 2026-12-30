import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeAuth, grant } from '../test-utils'
import { authHost, codeChallenge } from './authorization'
import { browser } from './browser'
import { safeReturnPath } from './returnPath'
import { currentToken, getSession, renew, resetSession, signOut, startSession, startSignIn } from './session'

const replace = vi.spyOn(browser, 'replace')
const reload = vi.spyOn(browser, 'reload')

let visibility: DocumentVisibilityState = 'visible'
Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
const become = (state: DocumentVisibilityState) => {
  visibility = state
  document.dispatchEvent(new Event('visibilitychange'))
}
const pageEvent = (type: 'pagehide' | 'pageshow', persisted: boolean) =>
  window.dispatchEvent(Object.assign(new Event(type), { persisted }))

beforeEach(() => {
  vi.useFakeTimers()
  visibility = 'visible'
  replace.mockReset().mockImplementation(() => undefined)
  reload.mockReset().mockImplementation(() => undefined)
  window.history.replaceState({}, '', '/calendar')
})
afterEach(() => {
  resetSession()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
})

const settle = () => vi.advanceTimersByTimeAsync(0)
const passed = (milliseconds: number) => vi.advanceTimersByTimeAsync(milliseconds)

async function start(...answers: Parameters<typeof fakeAuth>) {
  const auth = fakeAuth(...answers)
  startSession()
  await settle()
  return auth
}

/** The address the browser was sent to, once the challenge is computed. */
async function sentTo() {
  vi.useRealTimers()
  await vi.waitFor(() => expect(replace).toHaveBeenCalled())
  return new URL(replace.mock.calls.at(-1)![0])
}

const pending = () => JSON.parse(sessionStorage.getItem('calendarbuddy.sign-in')!) as
  { state: string; verifier: string; returnPath: string }

/** Everything a script could read from the browser's storage. */
const stored = () => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie])

describe('start', () => {
  it('opens the app with the token of a renewal and keeps it out of storage', async () => {
    localStorage.setItem('calendarbuddy.token', 'old-token')
    sessionStorage.setItem('calendarbuddy.token', 'old-token')
    sessionStorage.setItem('calendarbuddy.email', 'old@example.com')
    const auth = await start(grant('first-token'))
    expect(auth).toHaveBeenCalledTimes(1)
    expect(getSession()).toMatchObject({ phase: 'ready', email: 'family@example.com' })
    expect(currentToken()).toBe('first-token')
    expect(stored()).not.toMatch(/token|old@/)
  })

  it('goes to authBuddy after 401, with the requested page', async () => {
    window.history.replaceState({}, '', '/family')
    await start(401)
    const address = await sentTo()
    expect(getSession().phase).toBe('leaving')
    expect(address.origin + address.pathname).toBe('https://auth.localhost/api/auth/authorize')
    const { state, verifier, returnPath } = pending()
    expect(Object.fromEntries(address.searchParams)).toEqual({
      client_id: 'calendarbuddy', redirect_uri: 'https://calendar.localhost/auth/callback', state,
      code_challenge: await codeChallenge(verifier), code_challenge_method: 'S256',
    })
    expect(returnPath).toBe('/family')
    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(replace).toHaveBeenCalledTimes(1)
  })

  it.each([403, 404, 200])('shows an error for the unexpected answer %i and does not redirect', async status => {
    const auth = await start(status)
    expect(getSession()).toMatchObject({ phase: 'checking', problem: 'error' })
    await passed(120_000)
    expect(auth).toHaveBeenCalledTimes(1)
    expect(replace).not.toHaveBeenCalled()
  })

  it.each([429, 500, 503, 'offline'] as const)('tries again at growing intervals after %s', async answer => {
    const auth = await start(answer)
    expect(getSession()).toMatchObject({ phase: 'checking', problem: 'unavailable' })
    let requests = 1
    for (const pause of [1, 2, 4, 8, 16, 30, 30]) {
      await passed(pause * 1000 - 1)
      expect(auth).toHaveBeenCalledTimes(requests)
      await passed(1)
      expect(auth).toHaveBeenCalledTimes(++requests)
    }
    fakeAuth(grant('first'))
    await passed(30_000)
    expect(getSession()).toMatchObject({ phase: 'ready', problem: null })
    expect(replace).not.toHaveBeenCalled()
  })

  it('treats a request without an answer as unavailable', async () => {
    await start('silent')
    await passed(10_000)
    expect(getSession()).toMatchObject({ phase: 'checking', problem: 'unavailable' })
    expect(replace).not.toHaveBeenCalled()
  })
})

describe('renewal', () => {
  it('renews when less than one minute is left', async () => {
    const auth = await start(grant('first'), grant('second'))
    await passed(839_000)
    expect(auth).toHaveBeenCalledTimes(1)
    await passed(1_000)
    expect(currentToken()).toBe('second')
    expect(auth).toHaveBeenCalledTimes(2)
  })

  it('renews when the page becomes visible again, also after a sleep', async () => {
    const auth = await start(grant('first'), grant('second'))
    become('hidden')
    vi.setSystemTime(Date.now() + 3_600_000)
    expect(auth).toHaveBeenCalledTimes(1)
    become('visible')
    await settle()
    expect(currentToken()).toBe('second')
  })

  it('gives ten callers one request', async () => {
    await start(grant('first'))
    const auth = fakeAuth(grant('second'))
    const results = await Promise.all(Array.from({ length: 10 }, renew))
    expect(results).toEqual(Array(10).fill('renewed'))
    expect(auth).toHaveBeenCalledTimes(1)
  })

  it('keeps the page and the last token during an outage and continues afterwards', async () => {
    await start(grant('first'), 503)
    await passed(20 * 60_000)
    expect(getSession()).toMatchObject({ phase: 'ready', covered: false })
    expect(currentToken()).toBe('first')
    fakeAuth(grant('second'))
    await passed(30_000)
    expect(currentToken()).toBe('second')
    expect(replace).not.toHaveBeenCalled()
  })

  it('asks no more than every few seconds when the token is read every second during an outage', async () => {
    const auth = await start(grant('first'), 503)
    await passed(840_000)
    for (let second = 0; second < 120; second++) { currentToken(); await passed(1000) }
    expect(auth.mock.calls.length).toBeLessThan(40)
  })

  it('has no token once a renewal is refused', async () => {
    await start(grant('first'), 401)
    await passed(840_000)
    expect(currentToken()).toBeNull()
    expect(getSession()).toMatchObject({ phase: 'leaving', email: null })
    await sentTo()
    expect(await renew()).toBe('gone')
  })

  it('loads the page again for another account without ever holding its token', async () => {
    await start(grant('first'), grant('other', 'account-2'))
    await passed(840_000)
    expect(reload).toHaveBeenCalledTimes(1)
    // Whoever waits for a renewal now waits until the page has loaded again.
    expect(await Promise.race([renew(), Promise.resolve('waiting')])).toBe('waiting')
    expect(currentToken()).toBeNull()
    expect(getSession()).toMatchObject({ phase: 'leaving', email: null })
    expect(replace).not.toHaveBeenCalled()
  })
})

describe('a page restored by the browser', () => {
  it('is covered until a renewal succeeds', async () => {
    await start(grant('first'))
    fakeAuth(503)
    pageEvent('pagehide', true)
    expect(getSession().covered).toBe(true)
    pageEvent('pageshow', true)
    await settle()
    expect(getSession()).toMatchObject({ phase: 'ready', covered: true, problem: 'unavailable' })
    fakeAuth(grant('second'))
    await passed(1000)
    expect(getSession()).toMatchObject({ covered: false, problem: null })
  })

  it('leads to sign-in when the user has signed out meanwhile', async () => {
    await start(grant('first'))
    fakeAuth(401)
    pageEvent('pagehide', true)
    pageEvent('pageshow', true)
    await settle()
    expect(currentToken()).toBeNull()
    await sentTo()
  })

  it('ignores the events of an ordinary load', async () => {
    const auth = await start(grant('first'))
    pageEvent('pageshow', false)
    expect(getSession().covered).toBe(false)
    expect(auth).toHaveBeenCalledTimes(1)
  })
})

describe('signing out', () => {
  it('discards the session after 204 and opens the sign-in page, also for two calls', async () => {
    await start(grant('first'))
    const auth = fakeAuth(204)
    const results = await Promise.all([signOut(), signOut()])
    expect(results).toEqual([true, true])
    expect(auth).toHaveBeenCalledTimes(1)
    expect(auth.mock.calls[0][0]).toBe('/api/auth/logout')
    expect(currentToken()).toBeNull()
    await sentTo()
    expect(replace).toHaveBeenCalledWith('https://auth.localhost/')
    expect(sessionStorage.length).toBe(0)
  })

  it.each([403, 503, 'offline'] as const)('keeps the session after %s', async answer => {
    await start(grant('first'))
    fakeAuth(answer)
    expect(await signOut()).toBe(false)
    expect(currentToken()).toBe('first')
    expect(getSession().phase).toBe('ready')
    expect(replace).not.toHaveBeenCalled()
  })

  it('is not undone by a renewal that answers late', async () => {
    await start(grant('first'))
    let answer = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn((url: string) => url.endsWith('refresh')
      ? new Promise<Response>(resolve => { answer = resolve })
      : Promise.resolve(new Response(null, { status: 204 }))))
    const late = renew()
    await signOut()
    answer(new Response(JSON.stringify(grant('late')), { status: 200 }))
    expect(await late).toBe('gone')
    expect(currentToken()).toBeNull()
  })

  it('starts no sign-in of its own when a renewal is refused while signing out', async () => {
    await start(grant('first'))
    let answer = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn((url: string) => url.endsWith('logout')
      ? new Promise<Response>(resolve => { answer = resolve })
      : Promise.resolve(new Response('{}', { status: 401 }))))
    const leaving = signOut()
    expect(await renew()).toBe('gone')
    answer(new Response(null, { status: 204 }))
    expect(await leaving).toBe(true)
    await sentTo()
    expect(replace.mock.calls).toEqual([['https://auth.localhost/']])
  })
})

describe('callback page', () => {
  function callback(fragment: string, returnPath = '/settings') {
    sessionStorage.setItem('calendarbuddy.sign-in', JSON.stringify({ state: 'the-state', verifier: 'the-verifier', returnPath }))
    window.history.replaceState({}, '', `/auth/callback${fragment}`)
  }

  it('removes the code from the address, then exchanges it once', async () => {
    callback('#code=the-code&state=the-state')
    const length = window.history.length
    let addressAtExchange = ''
    const auth = vi.fn(async () => {
      addressAtExchange = window.location.href
      return new Response(JSON.stringify(grant('first-token')), { status: 200 })
    })
    vi.stubGlobal('fetch', auth)
    startSession()
    expect(window.location.hash).toBe('')
    await settle()
    expect(addressAtExchange).toBe('https://calendar.localhost/auth/callback')
    expect(window.history.length).toBe(length)
    expect(auth).toHaveBeenCalledTimes(1)
    const [url, init] = auth.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/auth/token')
    expect(JSON.parse(String(init.body))).toEqual({ clientId: 'calendarbuddy', code: 'the-code',
      codeVerifier: 'the-verifier', redirectUri: 'https://calendar.localhost/auth/callback' })
    expect(getSession()).toMatchObject({ phase: 'ready', returnPath: '/settings' })
    // The spent state stays, so that the back button does not end on an error page.
    expect(stored()).not.toMatch(/the-code|the-verifier|first-token/)
  })

  it.each([
    '', '#state=the-state', '#code=the-code', '#code=the-code&state=another',
  ])('exchanges nothing for the answer "%s"', async fragment => {
    callback(fragment)
    const auth = await start(grant('first'))
    expect(auth).not.toHaveBeenCalled()
    expect(getSession()).toMatchObject({ phase: 'failed', returnPath: '/settings' })
    expect(sessionStorage.getItem('calendarbuddy.sign-in')).toBeNull()
  })

  it('exchanges nothing for an answer the tab did not ask for', async () => {
    window.history.replaceState({}, '', '/auth/callback#code=the-code&state=the-state')
    const auth = await start(grant('first'))
    expect(auth).not.toHaveBeenCalled()
    expect(getSession().phase).toBe('failed')
  })

  it.each([400, 403, 503, 'offline'] as const)('does not repeat an exchange that failed with %s', async answer => {
    callback('#code=the-code&state=the-state')
    const auth = await start(answer)
    await passed(120_000)
    become('visible')
    expect(auth).toHaveBeenCalledTimes(1)
    expect(getSession().phase).toBe('failed')
    expect(replace).not.toHaveBeenCalled()
  })

  it('opens the page again, without an exchange, when the same sign-in is answered a second time', async () => {
    callback('#code=first&state=the-state')
    await start(grant('first'))
    resetSession()
    window.history.replaceState({}, '', '/auth/callback#code=second&state=the-state')
    const auth = await start(grant('again'))
    expect(auth.mock.calls.map(call => call[0])).toEqual(['/api/auth/refresh'])
    expect(getSession()).toMatchObject({ phase: 'ready', returnPath: '/settings' })
    expect(window.location.pathname).toBe('/settings')
    expect(window.location.hash).toBe('')
  })

  it('returns to the calendar when the remembered page is foreign', async () => {
    callback('#code=the-code&state=the-state', 'https://example.com/')
    await start(grant('first'))
    expect(getSession().returnPath).toBe('/calendar')
  })

  it('shows an error when the address has no auth host', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('blocked') })
    vi.useRealTimers()
    await startSignIn('/calendar')
    expect(getSession().phase).toBe('failed')
    expect(replace).not.toHaveBeenCalled()
  })
})

describe('addresses', () => {
  it('computes the challenge of the example in RFC 7636, appendix B', async () => {
    expect(await codeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')
  })

  it('derives the auth host from the own one', () => {
    expect(authHost('calendar.homebuddy.home.arpa')).toBe('auth.homebuddy.home.arpa')
    expect(authHost('calendar.localhost')).toBe('auth.localhost')
    expect(() => authHost('localhost')).toThrow()
    expect(() => authHost('192.168.0.10')).toThrow()
  })

  it.each(['/calendar', '/calendar?view=week&day=open', '/settings', '/settings#places', '/family'])('returns to %s', path => {
    expect(safeReturnPath(path)).toBe(path)
  })

  it.each([undefined, null, '', '/', '/login', '/auth/callback', '/elsewhere', '//example.com', 'https://example.com',
    '/\\example.com', '/%2F%2Fexample.com', '/calendar/../x', '/calendar?next=https://example.com',
    'calendar', '/\t/example.com', 'javascript:alert(1)'])('opens the calendar for %j', path => {
    expect(safeReturnPath(path)).toBe('/calendar')
  })
})
