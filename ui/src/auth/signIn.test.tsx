import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi } from '../api/calendar'
import { AppRoutes } from '../App'
import { fakeAuth, grant } from '../test-utils'
import { browser } from './browser'
import { resetSession } from './session'

const replace = vi.spyOn(browser, 'replace')

beforeEach(() => {
  replace.mockReset().mockImplementation(() => undefined)
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin' })
  vi.spyOn(familyApi, 'list').mockResolvedValue([{ id: 1, name: 'Ada', color: 'coral' }])
  vi.spyOn(calendarApi, 'range').mockResolvedValue([])
})
afterEach(() => {
  cleanup()
  resetSession()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  sessionStorage.clear()
  localStorage.clear()
  window.history.replaceState({}, '', '/')
})

/** A page load at this address. */
function load(path: string) {
  cleanup()
  resetSession()
  window.history.replaceState({}, '', path)
  render(<BrowserRouter><AppRoutes /></BrowserRouter>)
}
const here = () => `${window.location.pathname}${window.location.search}${window.location.hash}`
const sent = () => waitFor(() => expect(replace).toHaveBeenCalled())
const state = () => new URL(replace.mock.calls.at(-1)![0]).searchParams.get('state')
const shell = () => document.querySelector('.app-shell')

it.each([['/family', '/settings'], ['/settings', '/settings'], ['/calendar?view=week', '/calendar?view=week']])(
  'leads a visitor of %s through authBuddy to %s', async (requested, shown) => {
    fakeAuth(401)
    load(requested)
    await sent()
    expect(shell()).toBeNull()
    expect(accountApi.get).not.toHaveBeenCalled()

    fakeAuth(grant('first'))
    load(`/auth/callback#code=the-code&state=${state()}`)
    expect(await screen.findByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    await waitFor(() => expect(here()).toBe(shown))
  })

it.each([
  ['/login', '/calendar'], ['/register', '/calendar'], ['/login?next=//example.com', '/calendar'],
  ['/login?next=%2Ffamily', '/settings'], ['/', '/calendar'],
])('opens %s for a signed-in user as %s', async (old, shown) => {
  fakeAuth(grant('first'))
  load(old)
  expect(await screen.findByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
  await waitFor(() => expect(here()).toBe(shown))
  expect(replace).not.toHaveBeenCalled()
})

it.each([['/login', '/calendar'], ['/register?next=%2Fsettings', '/settings']])(
  'leads a visitor of %s into the flow', async (old, returnPath) => {
    fakeAuth(401)
    load(old)
    await sent()
    expect(JSON.parse(sessionStorage.getItem('calendarbuddy.sign-in')!).returnPath).toBe(returnPath)
  })

it('explains a failed sign-in and starts again only on request', async () => {
  const auth = fakeAuth(400)
  sessionStorage.setItem('calendarbuddy.sign-in', JSON.stringify({ state: 's', verifier: 'v', returnPath: '/settings' }))
  load('/auth/callback#code=expired&state=s')
  expect(await screen.findByRole('heading', { name: 'Signing in did not work' })).toBeInTheDocument()
  expect(replace).not.toHaveBeenCalled()
  expect(auth).toHaveBeenCalledTimes(1)
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await sent()
  expect(JSON.parse(sessionStorage.getItem('calendarbuddy.sign-in')!).returnPath).toBe('/settings')
})

it('says that signing in is unavailable and opens by itself when authBuddy is back', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  fakeAuth(503, grant('first'))
  load('/calendar')
  expect(await screen.findByRole('heading', { name: 'Sign-in is temporarily unavailable' })).toBeInTheDocument()
  expect(shell()).toBeNull()
  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(shell()).not.toBeNull()
  expect(replace).not.toHaveBeenCalled()
})

it('offers a button after an unexpected answer', async () => {
  const auth = fakeAuth(403, grant('first'))
  load('/calendar')
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
  expect(auth).toHaveBeenCalledTimes(2)
  expect(replace).not.toHaveBeenCalled()
})

it('keeps an open appointment editor and its input across an outage and renewals', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTimeAsync })
  fakeAuth(grant('first'), 503)
  load('/calendar')
  await user.click(await screen.findByRole('button', { name: 'New appointment' }))
  await user.type(screen.getByLabelText('Title'), 'Typed by hand')
  const form = screen.getByLabelText('Title')
  await act(() => vi.advanceTimersByTimeAsync(20 * 60_000))
  expect(screen.getByLabelText('Title')).toBe(form)
  fakeAuth(grant('second'))
  await act(() => vi.advanceTimersByTimeAsync(20 * 60_000))
  expect(screen.getByLabelText('Title')).toBe(form)
  expect(form).toHaveValue('Typed by hand')
  expect(replace).not.toHaveBeenCalled()
})

it('hides a restored page until it may be shown, and keeps its input', async () => {
  fakeAuth(grant('first'))
  load('/calendar')
  await userEvent.click(await screen.findByRole('button', { name: 'New appointment' }))
  await userEvent.type(screen.getByLabelText('Title'), 'Typed by hand')
  fakeAuth('offline')
  await act(async () => { window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })) })
  expect(screen.getByLabelText('Title')).not.toBeVisible()
  expect(screen.getByText('family@example.com')).not.toBeVisible()
  fakeAuth(grant('second'))
  await userEvent.click(screen.getByRole('button', { name: 'Try now' }))
  expect(screen.getByLabelText('Title')).toBeVisible()
  expect(screen.getByLabelText('Title')).toHaveValue('Typed by hand')
})

it.each(['', 'collapsed'])('signs out everywhere from the sidebar %s', async sidebar => {
  localStorage.setItem('calendarbuddy.sidebar-collapsed', sidebar ? 'yes' : 'no')
  fakeAuth(grant('first'), 204)
  load('/calendar')
  await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
  await sent()
  expect(shell()).toBeNull()
  expect(screen.queryByText('family@example.com')).toBeNull()
})

it.each([503, 'offline'] as const)('says that the user is still signed in after %s', async answer => {
  const auth = fakeAuth(grant('first'), answer)
  load('/calendar')
  await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
  const dialog = await screen.findByRole('dialog', { name: 'You are still signed in' })
  expect(shell()).not.toBeNull()
  expect(replace).not.toHaveBeenCalled()
  await userEvent.click(within(dialog).getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('dialog')).toBeInTheDocument()
  expect(auth).toHaveBeenCalledTimes(3)
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('sends one sign-out for two clicks', async () => {
  const auth = fakeAuth(grant('first'), 'silent')
  load('/calendar')
  const button = await screen.findByRole('button', { name: 'Sign out' })
  await userEvent.dblClick(button)
  expect(auth).toHaveBeenCalledTimes(2)
  expect(button).toBeDisabled()
})
