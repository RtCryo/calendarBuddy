import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Appointment } from '../api/calendar'
import { AppRoutes } from '../App'
import { resetSession } from '../auth/session'
import { signIn } from '../test-utils'

let visibility: DocumentVisibilityState
Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
const become = (state: DocumentVisibilityState) => act(async () => {
  visibility = state
  document.dispatchEvent(new Event('visibilitychange'))
})
const wait = (seconds: number) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000))

const appointment = (id: number, title: string): Appointment => ({
  appointmentId: id, occurrenceDate: '2026-10-14', seriesId: null, recurring: false, title, location: null, notes: null,
  allDay: true, startAt: null, endAt: null, startDate: '2026-10-14', endDate: '2026-10-14',
  participantIds: [], recurrence: null, version: 1,
})
const offline = () => Promise.reject(new Error('offline'))

beforeEach(() => {
  visibility = 'visible'
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date('2026-10-14T11:10:00Z'))
})
afterEach(() => { cleanup(); resetSession(); vi.restoreAllMocks(); vi.useRealTimers() })

function openAt(path: string) {
  signIn('token', 'family@example.com', 24 * 60 * 60)
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin' })
  const family = vi.spyOn(familyApi, 'list').mockResolvedValue([{ id: 1, name: 'Anna', color: 'coral' }])
  const range = vi.spyOn(calendarApi, 'range').mockResolvedValue([appointment(1, 'Market')])
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
  return { family, range }
}
const entries = (title: string) => within(screen.getByRole('grid', { name: 'Month calendar' })).queryAllByText(title)

it('reads again every minute while visible, not while hidden, and once when shown again', async () => {
  const { range } = openAt('/calendar')
  await screen.findByRole('grid', { name: 'Month calendar' })
  const first = range.mock.calls.length

  range.mockResolvedValue([appointment(1, 'Market'), appointment(2, 'Dentist')])
  await wait(61)
  expect(range.mock.calls.length).toBe(first + 1)
  expect(entries('Dentist')).toHaveLength(1)

  await become('hidden')
  await wait(600)
  expect(range.mock.calls.length).toBe(first + 1)

  await become('visible')
  expect(range.mock.calls.length).toBe(first + 2)
  await wait(61)
  expect(range.mock.calls.length).toBe(first + 3)
})

it('keeps the editor and its input while the calendar changes', async () => {
  const { range } = openAt('/calendar?day=open')
  await screen.findByRole('grid', { name: 'Month calendar' })
  await userEvent.click(screen.getByRole('button', { name: 'New appointment' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), 'Haircut')

  range.mockResolvedValue([appointment(2, 'Dentist')])
  await wait(61)
  expect(entries('Dentist')).toHaveLength(1)
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Haircut')
})

it('keeps the appointments when reading fails and shows the next successful answer', async () => {
  const { range } = openAt('/calendar')
  await screen.findByRole('grid', { name: 'Month calendar' })

  range.mockImplementation(offline)
  await wait(61)
  expect(entries('Market')).toHaveLength(1)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  range.mockResolvedValue([appointment(2, 'Dentist')])
  await wait(60)
  expect(entries('Dentist')).toHaveLength(1)
  expect(entries('Market')).toHaveLength(0)
})

it('shows the calendar once a later read succeeds after the first one failed', async () => {
  const { range } = openAt('/settings')
  await screen.findByText('Anna')
  range.mockImplementation(offline)
  await userEvent.click(screen.getByRole('link', { name: 'Calendar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded')

  range.mockResolvedValue([appointment(1, 'Market')])
  await wait(61)
  expect(entries('Market')).toHaveLength(1)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('does not leave the page loading when a newer read fails before the first one answers', async () => {
  const { range } = openAt('/settings')
  await screen.findByText('Anna')
  let answer!: (events: Appointment[]) => void
  range.mockImplementationOnce(() => new Promise(resolve => { answer = resolve })).mockImplementation(offline)
  await userEvent.click(screen.getByRole('link', { name: 'Calendar' }))
  await wait(61)
  await act(async () => answer([appointment(1, 'Market')]))
  expect(entries('Market')).toHaveLength(1)
  expect(screen.queryByText('Loading appointments…')).not.toBeInTheDocument()
})

it('keeps the family list and an open removal question when reading fails', async () => {
  const { family } = openAt('/settings')
  vi.spyOn(familyApi, 'impact').mockResolvedValueOnce({ deleteCount: 1, unlinkCount: 0 }).mockImplementation(offline)
  await userEvent.click(await screen.findByRole('button', { name: 'Remove Anna' }))

  family.mockImplementation(offline)
  await wait(61)
  expect(screen.getByRole('dialog', { name: 'Remove Anna?' })).toHaveTextContent('1 appointments will be deleted')
  expect(screen.queryByText(/could not be loaded/)).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Edit Anna' })).toBeInTheDocument()

  family.mockResolvedValue([])
  await wait(60)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('does not let an older answer replace a newer one', async () => {
  const { range } = openAt('/calendar')
  await screen.findByRole('grid', { name: 'Month calendar' })

  let answer!: (events: Appointment[]) => void
  range.mockImplementationOnce(() => new Promise(resolve => { answer = resolve }))
    .mockResolvedValue([appointment(2, 'Dentist')])
  await wait(61)
  await wait(60)
  expect(entries('Dentist')).toHaveLength(1)

  await act(async () => answer([appointment(3, 'Outdated')]))
  expect(entries('Dentist')).toHaveLength(1)
  expect(entries('Outdated')).toHaveLength(0)
})
