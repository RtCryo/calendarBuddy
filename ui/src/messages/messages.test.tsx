import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Account, type Member } from '../api/calendar'
import { AppRoutes } from '../App'
import { resetSession } from '../auth/session'
import { resetViewport, setViewport, signIn } from '../test-utils'

afterEach(() => { cleanup(); resetSession(); vi.restoreAllMocks(); localStorage.clear(); resetViewport() })

const town = { name: 'Bremen', latitude: 53, longitude: 8 } as unknown as Account['weatherPlace']
const anna: Member = { id: 1, name: 'Anna', color: 'coral' }

async function open({ members = [] as Member[], place = null as Account['weatherPlace'], path = '/calendar', width = 1440 } = {}) {
  setViewport(width)
  signIn()
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: place })
  vi.spyOn(familyApi, 'list').mockResolvedValue(members)
  vi.spyOn(calendarApi, 'range').mockResolvedValue([])
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
  await screen.findByRole(path === '/calendar' ? 'grid' : 'heading', { name: path === '/calendar' ? 'Month calendar' : 'Settings' })
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const row = (name: string) => screen.findByRole('button', { name })

it('counts the messages in the sidebar, lists them in place of the navigation, and returns', async () => {
  await open()
  await userEvent.click(await row('Messages 2'))
  const list = screen.getByRole('region', { name: 'Messages' })
  expect(within(list).getAllByRole('heading', { level: 3 }).map(node => node.textContent)).toEqual(['Add family members', 'Choose your town'])
  expect(screen.queryByRole('navigation', { name: 'Main navigation' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Back to navigation' })).toHaveFocus()
  await press('Back to navigation')
  expect(screen.getByRole('button', { name: 'Messages 2' })).toHaveFocus()
})

it('has no number without messages and says so in the list', async () => {
  await open({ members: [anna], place: town })
  await userEvent.click(await row('Messages'))
  expect(screen.getByText('No messages')).toBeInTheDocument()
})

it('keeps a dismissed message away until its reason has gone and come back', async () => {
  await open()
  await userEvent.click(await row('Messages 2'))
  await press('Dismiss: Add family members')
  expect(screen.queryByText('Add family members')).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Messages' })).toHaveFocus()
  cleanup()
  await open()
  await row('Messages 1')
  cleanup()
  await open({ members: [anna] })
  await row('Messages 1')
  await waitFor(() => expect(localStorage.getItem('calendarbuddy.dismissed-messages')).toBe(''))
  cleanup()
  await open()
  expect(await row('Messages 2')).toBeInTheDocument()
})

it('leads to the section of the settings and shows the navigation again', async () => {
  await open()
  await userEvent.click(await row('Messages 2'))
  await userEvent.click(screen.getByRole('link', { name: 'Choose town' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Place and time' })).toHaveFocus())
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
})

it('expands a collapsed sidebar for the messages only', async () => {
  localStorage.setItem('calendarbuddy.sidebar-collapsed', 'yes')
  await open()
  const shell = document.querySelector('.app-shell')!
  expect(shell).toHaveClass('collapsed')
  await userEvent.click(await row('Messages 2'))
  expect(shell).not.toHaveClass('collapsed')
  await press('Back to navigation')
  expect(shell).toHaveClass('collapsed')
  await press(/^Messages/)
  await press('Collapse sidebar')
  expect(shell).toHaveClass('collapsed')
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
})

it('shows the number on the menu button of smaller windows, and the list in the menu', async () => {
  await open({ width: 961 })
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAccessibleDescription('2 messages'))
  await press('Open menu')
  await press('Messages 2')
  await userEvent.click(screen.getByRole('link', { name: 'Choose town' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Place and time' })).toHaveFocus())
  expect(screen.queryByText(/Add family members to assign/)).not.toBeInTheDocument()
})

it('starts the menu with the navigation after messages were shown in it', async () => {
  await open({ width: 961 })
  await press('Open menu')
  await press(/^Messages/)
  await press('Close menu')
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await press('Open menu')
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
})
