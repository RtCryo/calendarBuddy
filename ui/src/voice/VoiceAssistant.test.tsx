import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi } from '../api/calendar'
import { AppRoutes } from '../App'
import { browser } from '../auth/browser'
import { resetSession } from '../auth/session'
import { fakeAuth, grant, resetViewport, setViewport, signIn as signedInPage } from '../test-utils'

type Options = {
  product: string
  contract: number
  getToken: () => string | null
  getView: () => unknown
  pageActions: { name: string; run: (args: Record<string, unknown>) => void }[]
  onChanged: (products: string[]) => void
  onUnauthorized: () => void
  onConversation: (active: boolean) => void
}

let options: Options | undefined

beforeAll(() => {
  customElements.define('homebuddy-voice', class extends HTMLElement {
    register(given: Options) { options = given }
  })
})

afterEach(() => {
  cleanup()
  resetSession()
  vi.restoreAllMocks()
  options = undefined
  vi.useRealTimers()
  vi.unstubAllGlobals()
  resetViewport()
  window.history.replaceState({}, '', '/')
})

function openAt(path: string, signedIn = true) {
  if (signedIn) signedInPage()
  else { resetSession(); fakeAuth(503) }
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin' })
  vi.spyOn(familyApi, 'list').mockResolvedValue([{ id: 1, name: 'Ada', color: 'coral' }])
  const range = vi.spyOn(calendarApi, 'range').mockResolvedValue([])
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
  return range
}

const element = () => document.querySelector('homebuddy-voice')

it('shows the element on signed-in pages only', async () => {
  openAt('/login', false)
  await act(async () => {})
  expect(element()).toBeNull()
  cleanup()

  openAt('/calendar')
  await waitFor(() => expect(element()).not.toBeNull())
  expect(options).toMatchObject({ contract: 1, product: 'calendarbuddy' })
  expect(options!.getToken()).toBe('token')
})

it('shows the calendar the assistant asks for and reports the view', async () => {
  const range = openAt('/settings')
  await waitFor(() => expect(options).toBeDefined())
  act(() => options!.pageActions[0].run({ date: '2026-11-03', view: 'week', member: 1 }))
  await waitFor(() => expect(range).toHaveBeenCalledWith('2026-11-02', '2026-11-09', 1))
  expect(options!.getView()).toEqual({ page: 'calendar', date: '2026-11-03', day: 'open', view: 'week', member: '1' })
  act(() => options!.pageActions[0].run({ member: 0 }))
  await waitFor(() => expect(options!.getView()).toEqual({ page: 'calendar', date: '2026-11-03', day: 'open', view: 'week' }))
})

it('keeps the day open during a conversation', async () => {
  setViewport(1440)
  vi.useFakeTimers({ shouldAdvanceTime: true })
  openAt('/calendar?day=open')
  await waitFor(() => expect(options).toBeDefined())
  await screen.findByRole('grid')
  act(() => options!.onConversation(true))
  await act(() => vi.advanceTimersByTimeAsync(200_000))
  expect(options!.getView()).toEqual({ page: 'calendar', day: 'open' })
  act(() => options!.onConversation(false))
  await act(() => vi.advanceTimersByTimeAsync(61_000))
  expect(options!.getView()).toEqual({ page: 'calendar' })
})

it('reloads after a voice change and keeps the open dialog and its input', async () => {
  const range = openAt('/calendar?view=month')
  await userEvent.click(await screen.findByRole('button', { name: 'New appointment' }))
  await userEvent.type(screen.getByLabelText('Title'), 'Typed by hand')
  await waitFor(() => expect(options).toBeDefined())
  const before = range.mock.calls.length
  act(() => options!.onChanged(['calendarbuddy']))
  await waitFor(() => expect(range.mock.calls.length).toBe(before + 1))
  expect(screen.getByLabelText('Title')).toHaveValue('Typed by hand')
  expect(screen.queryByText('Loading appointments…')).toBeNull()
})

it('shows a date while editing in the day panel and keeps the input, and opens the agenda\'s closed day', async () => {
  setViewport(1440)
  openAt('/calendar')
  await userEvent.click(await screen.findByRole('button', { name: 'New appointment' }))
  await userEvent.type(screen.getByLabelText('Title'), 'Typed by hand')
  await waitFor(() => expect(options).toBeDefined())
  act(() => options!.pageActions[0].run({ date: '2027-02-02' }))
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('February 2027'))
  expect(screen.getByLabelText('Title')).toHaveValue('Typed by hand')

  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  act(() => options!.pageActions[0].run({ date: '2027-02-03', view: 'agenda' }))
  expect(await screen.findByRole('heading', { name: 'Wed, 3 February' })).toBeInTheDocument()
})

it('gives the widget the renewed token in a conversation longer than a token lives', async () => {
  const auth = fakeAuth(grant('second'), grant('third'))
  vi.useFakeTimers({ shouldAdvanceTime: true })
  openAt('/calendar')
  await waitFor(() => expect(options).toBeDefined())
  expect(options!.getToken()).toBe('token')
  await act(() => vi.advanceTimersByTimeAsync(15 * 60_000))
  expect(options!.getToken()).toBe('second')
  await act(() => vi.advanceTimersByTimeAsync(15 * 60_000))
  expect(options!.getToken()).toBe('third')
  expect(auth).toHaveBeenCalledTimes(2)
  expect(element()).not.toBeNull()
})

it('keeps giving a token while authBuddy does not answer, and stays on the page', async () => {
  const replace = vi.spyOn(browser, 'replace').mockImplementation(() => undefined)
  fakeAuth(503)
  vi.useFakeTimers({ shouldAdvanceTime: true })
  openAt('/calendar')
  await waitFor(() => expect(options).toBeDefined())
  await act(() => vi.advanceTimersByTimeAsync(16 * 60_000))
  expect(options!.getToken()).toBe('token')
  await act(async () => options!.onUnauthorized())
  expect(options!.getToken()).toBe('token')
  expect(replace).not.toHaveBeenCalled()
})

it('renews after the voice service rejects the token, and leads to sign-in only after a refusal', async () => {
  const replace = vi.spyOn(browser, 'replace').mockImplementation(() => undefined)
  fakeAuth(grant('second'), 401)
  window.history.replaceState({}, '', '/calendar')
  openAt('/calendar')
  await waitFor(() => expect(options).toBeDefined())
  await act(async () => options!.onUnauthorized())
  expect(options!.getToken()).toBe('second')
  expect(replace).not.toHaveBeenCalled()
  await act(async () => options!.onUnauthorized())
  expect(options!.getToken()).toBeNull()
  await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringContaining('https://auth.localhost/api/auth/authorize?')))
  expect(element()).toBeNull()
})
