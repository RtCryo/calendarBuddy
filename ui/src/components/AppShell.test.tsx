import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi } from '../api/calendar'
import { AppRoutes } from '../App'
import { clearSession, setSession } from '../auth/storage'

afterEach(() => { cleanup(); clearSession(); vi.restoreAllMocks(); localStorage.clear() })

function openAt(path: string) {
  setSession('token', 'family@example.com')
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin' })
  vi.spyOn(familyApi, 'list').mockResolvedValue([])
  vi.spyOn(calendarApi, 'range').mockResolvedValue([])
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
}

it('shows the brand, Calendar and Settings links, the active page, email, and sign-out without a top bar', async () => {
  openAt('/settings')
  const nav = screen.getByRole('navigation', { name: 'Main navigation' })
  expect(screen.getByRole('link', { name: 'calendarBuddy home' })).toHaveTextContent('calendarBuddy')
  expect(within(nav).getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('link', { name: 'Calendar' })).not.toHaveAttribute('aria-current')
  expect(screen.getByText('family@example.com')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Sign out' })).toHaveAttribute('title', 'Sign out')
  expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument()
  expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
})

it('leads an old family link to the settings', async () => {
  openAt('/family')
  expect(await screen.findByRole('heading', { name: 'Family' })).toBeInTheDocument()
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
})

it('collapses the sidebar, keeps the link names, and remembers the choice', async () => {
  openAt('/calendar')
  await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
  expect(document.querySelector('.app-shell')).toHaveClass('collapsed')
  expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
  const nav = screen.getByRole('navigation', { name: 'Main navigation' })
  for (const name of ['Calendar', 'Settings']) expect(within(nav).getByRole('link', { name })).toHaveAttribute('title', name)
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()

  cleanup()
  openAt('/calendar')
  expect(document.querySelector('.app-shell')).toHaveClass('collapsed')
  await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }))
  expect(document.querySelector('.app-shell')).not.toHaveClass('collapsed')
})

it('works expanded and collapsible when the browser has no storage', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (this: Storage, key: string) {
    if (this === localStorage) throw new Error('blocked')
    return key.endsWith('token') ? 'token' : null
  })
  const write = Storage.prototype.setItem
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key: string, value: string) {
    if (this === localStorage) throw new Error('blocked')
    write.call(this, key, value)
  })
  openAt('/calendar')
  expect(document.querySelector('.app-shell')).not.toHaveClass('collapsed')
  await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
  expect(document.querySelector('.app-shell')).toHaveClass('collapsed')
})

it('opens the calendar from the workspace root', async () => {
  openAt('/')
  expect(await screen.findByRole('grid', { name: 'Month calendar' })).toBeInTheDocument()
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Calendar' })).toHaveAttribute('aria-current', 'page')
})

it('shows a not-found state with a link to the calendar for unknown routes', async () => {
  openAt('/nope')
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Go to Calendar' }))
  expect(await screen.findByRole('grid', { name: 'Month calendar' })).toBeInTheDocument()
})

it('signs out to the login page', async () => {
  openAt('/calendar')
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await screen.findByRole('heading', { name: /sign in|welcome/i })).toBeInTheDocument()
})
