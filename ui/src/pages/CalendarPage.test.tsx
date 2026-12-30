import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Appointment } from '../api/calendar'
import { resetViewport, setViewport } from '../test-utils'
import { announceDataChanged } from '../voice/changes'
import { AccountProvider } from '../account/AccountProvider'
import { AccountContext } from '../account/context'
import { CalendarPage } from './CalendarPage'

const anna = { id: 1, name: 'Anna', color: 'coral' }
const ben = { id: 2, name: 'Ben', color: 'teal' }
const leo = { id: 3, name: 'Leo', color: 'amber' }

/** Wednesday, 14 October 2026, 13:10 in Berlin. */
const NOW = '2026-10-14T11:10:00Z'
const clock = (instant = NOW) => { vi.useFakeTimers({ shouldAdvanceTime: true }); vi.setSystemTime(new Date(instant)) }

beforeEach(() => { vi.spyOn(familyApi, 'list').mockResolvedValue([anna, ben, leo]) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); resetViewport() })

const timed = (id: number, title: string, start: string, end: string, extra: Partial<Appointment> = {}): Appointment => ({
  appointmentId: id, occurrenceDate: start.slice(0, 10), seriesId: null, recurring: false, title, location: null, notes: null,
  allDay: false, startAt: `${start}:00+01:00`, endAt: `${end}:00+01:00`, startDate: null, endDate: null,
  participantIds: [1], recurrence: null, version: 3, ...extra,
})
const wholeDays = (id: number, title: string, from: string, to: string, extra: Partial<Appointment> = {}) =>
  timed(id, title, `${from}T00:00`, `${to}T00:00`, { allDay: true, startAt: null, endAt: null, startDate: from, endDate: to, ...extra })
const series = (extra: Partial<Appointment> = {}): Appointment => timed(10, 'Swimming', '2026-11-03T16:00', '2026-11-03T17:00', {
  seriesId: 10, recurring: true, participantIds: [2], version: 4,
  recurrence: { frequency: 'WEEKLY', interval: 1, weekdays: ['TUESDAY'], until: null, count: null }, ...extra })

let goTo: (to: string | number) => void
function Where() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => { goTo = to => void navigate(to as string) })
  return <div data-testid="where">{location.search}</div>
}
/** Renders the page with the selected day open, unless `asLinked` keeps the URL as it is. */
function renderAt(url: string, asLinked = false) {
  const entry = asLinked || url.includes('day=') || url.includes('view=agenda') ? url : `${url}${url.includes('?') ? '&' : '?'}day=open`
  return render(<MemoryRouter initialEntries={[entry]}><Where /><Routes>
    <Route path="/calendar" element={<CalendarPage />} /><Route path="/settings" element={<h1>Settings page</h1>} />
  </Routes></MemoryRouter>)
}
const where = () => new URLSearchParams(screen.getByTestId('where').textContent!)
const heading = () => screen.getByRole('heading', { level: 1 })
const panel = () => screen.getByRole('complementary', { name: 'Selected day' })
const grid = () => screen.findByRole('grid', { name: 'Month calendar' })
const dayButton = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"]`)!
const cell = (date: string) => dayButton(date).closest('[role=gridcell]')!
const range = (events: Appointment[] = []) => vi.spyOn(calendarApi, 'range').mockResolvedValue(events)
const button = (name: string | RegExp, scope = screen as Pick<typeof screen, 'getByRole'>) => scope.getByRole('button', { name })

it('opens on five weeks with the current one in the middle and today selected', async () => {
  clock()
  const load = range()
  renderAt('/calendar')
  await grid()
  expect(load).toHaveBeenCalledWith('2026-09-28', '2026-11-02', undefined)
  expect(heading()).toHaveTextContent('October 2026')
  expect(button('Month')).toHaveAttribute('aria-pressed', 'true')
  const rows = within(screen.getByRole('grid')).getAllByRole('row').slice(1)
  expect(rows).toHaveLength(5)
  expect(rows.map(row => row.classList.contains('compact'))).toEqual([true, true, false, false, false])
  expect(within(rows[2]).getByRole('button', { name: /^Wednesday, 14 October 2026 \(today\), no appointments/ })).toBeInTheDocument()
  expect(cell('2026-10-14')).toHaveAttribute('aria-current', 'date')
  expect(cell('2026-10-14')).toHaveClass('day-today', 'selected')
  expect(cell('2026-10-14')).toHaveTextContent('Today')
  expect(cell('2026-10-13')).toHaveClass('day-past')
  expect(cell('2026-10-15')).toHaveClass('day-coming')
  expect(cell('2026-09-28')).toHaveTextContent('28Sep')
  expect(cell('2026-11-01')).toHaveTextContent('1Nov')
  expect(document.querySelectorAll('.selected')).toHaveLength(1)
})

it('keeps the week of the first of a month in the middle', async () => {
  clock('2026-10-01T08:00:00Z')
  const load = range()
  renderAt('/calendar')
  await grid()
  expect(load).toHaveBeenCalledWith('2026-09-14', '2026-10-19', undefined)
})

it('selects a day without moving the grid and restores it from the URL', async () => {
  clock()
  const load = range()
  const first = renderAt('/calendar')
  await grid()
  await userEvent.click(dayButton('2026-10-30'))
  expect(where().get('date')).toBe('2026-10-30')
  expect(where().get('at')).toBe('2026-10-14')
  expect(cell('2026-10-30')).toHaveClass('selected')
  expect(cell('2026-10-14')).not.toHaveClass('selected')
  expect(cell('2026-10-14')).toHaveTextContent('Today')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  first.unmount()

  load.mockClear()
  renderAt('/calendar?date=2026-10-30&at=2026-10-14')
  await grid()
  expect(load).toHaveBeenCalledWith('2026-09-28', '2026-11-02', undefined)
})

it('centers the week of a link with a date alone, and Today returns', async () => {
  clock()
  const load = range()
  renderAt('/calendar?date=2027-03-10')
  await grid()
  expect(load).toHaveBeenCalledWith('2027-02-22', '2027-03-29', undefined)
  await userEvent.click(button('Today'))
  await waitFor(() => expect(load).toHaveBeenLastCalledWith('2026-09-28', '2026-11-02', undefined))
  expect(where().get('date')).toBeNull()
  expect(where().get('at')).toBeNull()
})

it('moves by month, week, and agenda period and keeps the view and member in the URL', async () => {
  clock()
  const load = range()
  renderAt('/calendar?member=1')
  await grid()
  expect(button('Anna')).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(button('Next period'))
  await waitFor(() => expect(heading()).toHaveTextContent('November 2026'))
  expect(where().get('member')).toBe('1')
  await userEvent.click(button('Week'))
  await waitFor(() => expect(screen.getByRole('group', { name: 'Week calendar' })).toBeInTheDocument())
  expect(where().get('view')).toBe('week')
  await userEvent.click(button('Today'))
  await waitFor(() => expect(heading()).toHaveTextContent('12–18 October 2026'))
  await userEvent.click(button('Agenda'))
  await waitFor(() => expect(load).toHaveBeenLastCalledWith('2026-10-14', '2026-11-13', 1))
  expect(heading()).toHaveTextContent('14 October – 12 November 2026')
  await userEvent.click(button('Next period'))
  expect(where().get('date')).toBe('2026-11-13')
  await userEvent.click(button('Whole family'))
  expect(where().get('member')).toBeNull()
  expect(button('Whole family')).toHaveAttribute('aria-pressed', 'true')
})

it('moves focus with the arrow keys and the grid by week with Page Up, Page Down, and the wheel', async () => {
  clock()
  setViewport(1440)
  const load = range()
  renderAt('/calendar')
  await grid()
  dayButton('2026-10-14').focus()
  await userEvent.keyboard('{ArrowRight}{ArrowDown}')
  expect(dayButton('2026-10-22')).toHaveFocus()
  expect(where().get('date')).toBeNull()

  await userEvent.keyboard('{PageDown}')
  await waitFor(() => expect(load).toHaveBeenLastCalledWith('2026-10-05', '2026-11-09', undefined))
  await waitFor(() => expect(dayButton('2026-10-29')).toHaveFocus())
  expect(where().get('at')).toBe('2026-10-21')
  expect(where().get('date')).toBeNull()

  fireEvent.wheel(screen.getByRole('grid'), { deltaY: -100 })
  await waitFor(() => expect(where().get('at')).toBeNull())
  expect(cell('2026-10-14')).toHaveClass('selected')
})

it('leaves the wheel alone while the page itself scrolls', async () => {
  clock()
  setViewport(1440)
  range()
  renderAt('/calendar')
  await grid()
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2000)
  fireEvent.wheel(screen.getByRole('grid'), { deltaY: 100 })
  expect(where().get('at')).toBeNull()
})

it('shows bars once, three rows with the rest behind "+N more", and dots in compact weeks', async () => {
  clock()
  const busy = [1, 2, 3, 4, 5].map(id => timed(id, `Task ${id}`, `2026-10-15T0${id}:00`, `2026-10-15T0${id}:30`))
  range([...busy, wholeDays(20, 'Holidays', '2026-10-19', '2026-10-21'),
    timed(30, 'Judo', '2026-10-06T15:00', '2026-10-06T16:00', { participantIds: [3] }),
    timed(31, 'Cinema', '2026-10-06T18:00', '2026-10-06T19:00', { participantIds: [1, 2] })])
  renderAt('/calendar')
  await grid()
  expect(within(cell('2026-10-15') as HTMLElement).getAllByText(/^Task/)).toHaveLength(2)
  expect(screen.getByRole('button', { name: /3 more appointments on Thursday, 15 October/ })).toHaveTextContent('+3 more')
  expect(within(screen.getByRole('grid')).getAllByText('Holidays')).toHaveLength(1)
  expect(cell('2026-10-19')).toHaveTextContent('Holidays')

  expect(cell('2026-10-06')).toHaveTextContent('2 events')
  expect(cell('2026-10-06').querySelectorAll('.summary .dot')).toHaveLength(3)
  expect(within(screen.getByRole('grid')).queryByText('Judo')).not.toBeInTheDocument()

  await userEvent.click(button(/3 more appointments/))
  expect(within(panel()).getAllByRole('button', { name: /Task/ })).toHaveLength(5)
  await userEvent.click(dayButton('2026-10-06'))
  expect(within(panel()).getByRole('button', { name: /Judo/ })).toBeInTheDocument()
  expect(within(panel()).getByRole('button', { name: /Cinema/ })).toBeInTheDocument()
})

it('keeps appointments in month cells for reading: the panel of the day opens them', async () => {
  clock()
  range([timed(1, 'Dentist', '2026-10-16T09:30', '2026-10-16T10:15')])
  renderAt('/calendar', true)
  await grid()
  expect(within(cell('2026-10-16') as HTMLElement).getAllByRole('button')).toHaveLength(1)
  // The stylesheet lets pointers fall through the entry to the day's button, which jsdom cannot show.
  expect(within(cell('2026-10-16') as HTMLElement).getByText('Dentist').closest('button')).toBeNull()
  await userEvent.click(dayButton('2026-10-16'))
  expect(within(panel()).getByRole('button', { name: /Dentist/ })).toBeInTheDocument()
})

it('shows markers per member and the selected day below the month on narrow viewports', async () => {
  clock()
  setViewport(375)
  range([timed(1, 'Dentist', '2026-10-14T09:30', '2026-10-14T10:15', { participantIds: [1, 2] })])
  renderAt('/calendar')
  await grid()
  expect(dayButton('2026-10-14')).toHaveAccessibleName('Wednesday, 14 October 2026 (today), 1 appointment for Anna, Ben')
  expect(cell('2026-10-14').querySelectorAll('.dot')).toHaveLength(2)
  expect(within(screen.getByRole('grid')).queryByRole('button', { name: /Dentist/ })).not.toBeInTheDocument()
  expect(within(panel()).getByRole('button', { name: /Dentist/ })).toBeInTheDocument()
})

it('shows one day of hours under a row of days in the week on narrow viewports', async () => {
  clock()
  setViewport(375)
  range([timed(1, 'Friday film', '2026-10-16T18:00', '2026-10-16T19:00')])
  renderAt('/calendar?view=week')
  await screen.findByRole('group', { name: 'Week calendar' })
  expect(screen.queryByRole('button', { name: /Friday film/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  await userEvent.click(button(/^Friday, 16 October/))
  expect(button(/Friday film/)).toBeInTheDocument()
})

it('lays overlapping appointments side by side, scrolls to 07:00, marks now, and only selects from a slot', async () => {
  clock()
  range([timed(1, 'Event 1', '2026-10-14T09:00', '2026-10-14T11:00'), timed(2, 'Event 2', '2026-10-14T09:30', '2026-10-14T10:30'),
    wholeDays(3, 'Holiday', '2026-10-13', '2026-10-13')])
  const { container } = renderAt('/calendar?view=week')
  await screen.findByRole('group', { name: 'Week calendar' })
  expect(screen.getByRole('region', { name: /Hourly schedule/ }).scrollTop).toBe(7 * 62)
  expect(within(screen.getByRole('row', { name: /All day/ })).getByRole('button', { name: /All day, Holiday/ })).toBeInTheDocument()
  expect([...container.querySelectorAll<HTMLElement>('.week-event-position')].map(node => node.style.width)).toEqual(['50%', '50%'])
  expect(container.querySelectorAll('.now-line')).toHaveLength(1)
  await userEvent.click(button('Select Thursday, 15 October 2026 at 14:00'))
  expect(where().get('date')).toBe('2026-10-15')
  expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument()
})

it('lists an appointment over several days on each of them in the agenda', async () => {
  clock()
  range([wholeDays(1, 'Trip', '2026-10-19', '2026-10-23'), timed(2, 'Piano', '2026-10-14T15:00', '2026-10-14T16:00')])
  renderAt('/calendar?view=agenda')
  const agenda = await screen.findByRole('list', { name: 'Agenda' })
  const days = within(agenda).getAllByRole('listitem')
  expect(days).toHaveLength(6)
  expect(days[0]).toHaveTextContent('Now 13:10')
  expect(within(agenda).getAllByRole('button', { name: /Trip, until 23 October/ })).toHaveLength(5)
  expect(within(agenda).getAllByText(/Now /)).toHaveLength(1)
})

it('describes the selected day with its distance, the current time, and the wait for the next appointment', async () => {
  clock()
  range([timed(1, 'Dentist', '2026-10-14T09:30', '2026-10-14T10:15'), timed(2, 'School project', '2026-10-14T14:00', '2026-10-14T15:30'),
    wholeDays(3, 'Ben in Hamburg', '2026-10-12', '2026-10-14')].map(item => ({ ...item,
    startAt: item.startAt?.replace('+01:00', '+02:00') ?? null, endAt: item.endAt?.replace('+01:00', '+02:00') ?? null })))
  renderAt('/calendar')
  await grid()
  const day = panel()
  expect(day).toHaveTextContent('Today, 3 appointments')
  expect(within(day).getByRole('heading', { name: 'Wed, 14 October' })).toBeInTheDocument()
  const list = day.querySelector('.event-list')!
  expect([...list.children].map(node => node.textContent)).toEqual([
    expect.stringContaining('Ben in Hamburg'), expect.stringContaining('Dentist'), 'Now 13:10', expect.stringContaining('starts in 50 minutes')])
  expect(list.children[0]).toHaveTextContent('All day, until today')
  expect(list.children[1]).toHaveClass('over')

  await userEvent.click(dayButton('2026-10-08'))
  expect(panel()).toHaveTextContent('6 days ago')
  await userEvent.click(dayButton('2026-10-18'))
  expect(panel()).toHaveTextContent('In 4 days, no appointments')
  expect(within(panel()).getByRole('heading', { name: 'Nothing planned' })).toBeInTheDocument()
  expect(within(panel()).queryByRole('button', { name: /new|add/i })).not.toBeInTheDocument()
})

it('marks the current time above a running appointment, which says when it ends', async () => {
  clock()
  range([timed(1, 'Dentist', '2026-10-14T09:30', '2026-10-14T10:15'), timed(2, 'Lunch', '2026-10-14T13:00', '2026-10-14T13:46'),
    timed(3, 'School project', '2026-10-14T14:00', '2026-10-14T15:30')].map(item => ({ ...item,
    startAt: item.startAt!.replace('+01:00', '+02:00'), endAt: item.endAt!.replace('+01:00', '+02:00') })))
  renderAt('/calendar')
  await grid()
  const list = panel().querySelector('.event-list')!
  expect([...list.children].map(node => node.textContent)).toEqual([expect.stringContaining('Dentist'), 'Now 13:10',
    expect.stringContaining('ends in 36 minutes'), expect.stringContaining('starts in 50 minutes')])
  expect(list.children[2]).not.toHaveClass('over')
  expect(list.children[2]).toHaveAccessibleName(/Lunch.*ends in 36 minutes/)
  // 10 of its 46 minutes have passed; nothing else is filled.
  expect(list.children[2]).toHaveStyle({ '--elapsed': '22%' })
  expect(list.querySelectorAll('.running')).toHaveLength(1)
})

/** The hex colors of an appointment's fill, in their order. */
const fillOf = (node: Element) => (node as HTMLElement).style.getPropertyValue('--fill').match(/#[0-9a-f]{6}/g)
const [CORAL, TEAL, AMBER] = ['#ad3d2d', '#116653', '#895500']
const entryOf = (title: string, scope: Element = document.body) => [...scope.querySelectorAll('.appointment')].find(node => node.textContent!.includes(title))!

it('fills month entries and bars with the members\' colors and outlines them once over', async () => {
  clock()
  range([timed(1, 'Dentist', '2026-10-16T09:30', '2026-10-16T10:15', { participantIds: [2] }),
    timed(2, 'Cinema', '2026-10-16T18:00', '2026-10-16T19:00', { participantIds: [2, 1] }),
    wholeDays(3, 'Holidays', '2026-10-19', '2026-10-21', { participantIds: [1, 2, 3] }),
    timed(4, 'Unknown', '2026-10-22T18:00', '2026-10-22T19:00', { participantIds: [99] }),
    timed(5, 'Breakfast', '2026-10-14T07:00', '2026-10-14T08:00', { participantIds: [1, 2] })])
  renderAt('/calendar', true)
  const month = await grid()
  expect(fillOf(entryOf('Dentist', month))).toEqual([TEAL])
  expect(entryOf('Dentist', month)).toHaveTextContent(/^10:30Dentist$/)
  expect(fillOf(entryOf('Cinema', month))).toEqual([CORAL, TEAL])
  expect(fillOf(entryOf('Holidays', month))).toEqual([CORAL, TEAL, AMBER])
  expect(entryOf('Holidays', month)).toHaveClass('bar')
  expect(entryOf('Holidays', month).textContent).toBe('Holidays')
  expect((entryOf('Unknown', month) as HTMLElement).style.getPropertyValue('--fill')).toContain('#1e2a4a')
  expect(entryOf('Breakfast', month)).toHaveClass('over')
  expect((entryOf('Breakfast', month) as HTMLElement).style.getPropertyValue('--outline')).toBe(`linear-gradient(90deg, ${CORAL} 0% 50%, ${TEAL} 50% 100%)`)
  expect(entryOf('Cinema', month)).not.toHaveClass('over')
})

it('outlines the part of a longer appointment that lies on past days', async () => {
  clock('2026-10-20T08:00:00Z')
  range([wholeDays(1, 'Holidays', '2026-10-15', '2026-10-21'), timed(2, 'Night shift', '2026-10-19T21:00', '2026-10-20T18:00')])
  const month = renderAt('/calendar', true)
  await grid()
  const bars = [...document.querySelectorAll('.bar')].filter(node => node.textContent === 'Holidays')
  expect(bars.map(node => node.classList.contains('over'))).toEqual([true, false])
  month.unmount()

  renderAt('/calendar?view=week')
  const week = await screen.findByRole('group', { name: 'Week calendar' })
  expect(within(week).getAllByRole('button', { name: /Night shift/ }).map(node => node.classList.contains('over'))).toEqual([true, false])
  expect(within(week).getAllByRole('button', { name: /Holidays/ }).map(node => node.classList.contains('over'))).toEqual([true, false, false])
})

it('fills week blocks and all-day rows without initials and names everyone for assistive technology', async () => {
  clock()
  range([timed(1, 'Cinema', '2026-10-16T18:00', '2026-10-16T19:00', { participantIds: [1, 2] }),
    timed(2, 'Dentist', '2026-10-13T09:00', '2026-10-13T10:00', { participantIds: [3] }),
    wholeDays(3, 'Trip', '2026-10-17', '2026-10-17', { participantIds: [1, 2, 3] })])
  renderAt('/calendar?view=week', true)
  await screen.findByRole('group', { name: 'Week calendar' })
  const block = button(/Cinema/)
  expect(fillOf(block)).toEqual([CORAL, TEAL])
  expect(block).toHaveTextContent(/^Cinema\d\d:\d\d–\d\d:\d\d$/)
  expect(block).toHaveAccessibleName(/with Anna and Ben$/)
  expect(button(/Dentist/)).toHaveClass('over')
  expect(fillOf(button(/Trip/))).toEqual([CORAL, TEAL, AMBER])
  expect(button(/Trip/)).toHaveAccessibleName(/with Anna and Ben and Leo$/)
})

it('names the members in the rows of the day panel and the agenda', async () => {
  clock()
  const items = [timed(1, 'Dentist', '2026-10-15T09:30', '2026-10-15T10:15', { participantIds: [2], location: 'Main Street 4' }),
    timed(2, 'Cinema', '2026-10-15T18:00', '2026-10-15T19:00', { participantIds: [1, 2] }),
    timed(3, 'Dinner', '2026-10-15T20:00', '2026-10-15T21:00', { participantIds: [1, 2, 3], location: 'Home' }),
    wholeDays(4, 'Trip', '2026-10-15', '2026-10-17', { participantIds: [3], location: 'Hamburg' })]
  range(items)
  const page = renderAt('/calendar?date=2026-10-15')
  await grid()
  const notes = (scope: Element) => Object.fromEntries([...scope.querySelectorAll('.event-row')].map(row =>
    [row.querySelector('.row-title')!.textContent, row.querySelector('.row-text .row-note')!.textContent]))
  expect(notes(panel())).toEqual({ Dentist: 'Ben · Main Street 4', Cinema: 'Anna, Ben', Dinner: 'Whole family · Home', Trip: 'Leo · Hamburg' })
  expect(within(panel()).getByRole('button', { name: /Trip/ })).toHaveTextContent('All day, until 17 October')
  expect(within(panel()).getByRole('button', { name: /Dinner, with Anna and Ben and Leo, at Home/ })).toBeInTheDocument()
  expect(fillOf(entryOf('Dinner', panel()))).toEqual([CORAL, TEAL, AMBER])
  page.unmount()

  renderAt('/calendar?view=agenda')
  const agenda = await screen.findByRole('list', { name: 'Agenda' })
  expect(notes(within(agenda).getAllByRole('listitem')[0])).toEqual({ Dentist: 'Ben · Main Street 4', Cinema: 'Anna, Ben',
    Dinner: 'Whole family · Home', Trip: 'Leo · Hamburg, until 17 October' })
})

it('steps to the next day, also into a week that was not visible', async () => {
  clock()
  const load = range()
  renderAt('/calendar?date=2026-11-01&at=2026-10-14')
  await grid()
  await userEvent.click(button('Next day'))
  expect(where().get('date')).toBe('2026-11-02')
  expect(where().get('at')).toBeNull()
  await waitFor(() => expect(load).toHaveBeenLastCalledWith('2026-10-19', '2026-11-23', undefined))
})

it('moves today to Monday at midnight and follows with the calendar', async () => {
  clock('2026-10-18T21:59:30Z')
  const load = range()
  renderAt('/calendar')
  await grid()
  expect(cell('2026-10-18')).toHaveAttribute('aria-current', 'date')
  await act(() => vi.advanceTimersByTimeAsync(31000))
  await waitFor(() => expect(cell('2026-10-19')).toHaveAttribute('aria-current', 'date'))
  expect(cell('2026-10-19')).toHaveClass('selected')
  expect(load).toHaveBeenLastCalledWith('2026-10-05', '2026-11-09', undefined)
})

it('keeps the previous calendar while loading and ignores a late answer', async () => {
  clock()
  const answers: ((events: Appointment[]) => void)[] = []
  const load = vi.spyOn(calendarApi, 'range').mockResolvedValueOnce([timed(1, 'Piano', '2026-10-14T15:00', '2026-10-14T16:00')])
    .mockImplementation(() => new Promise(resolve => { answers.push(resolve) }))
  renderAt('/calendar')
  await grid()
  await userEvent.click(button('Next period'))
  expect(screen.getByRole('status')).toHaveTextContent('Loading appointments')
  expect(screen.getByRole('grid')).toBeInTheDocument()
  expect(dayButton('2026-10-14')).toBeInTheDocument()
  await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  await userEvent.click(button('Next period'))
  await waitFor(() => expect(answers.length).toBeGreaterThanOrEqual(2))
  await act(async () => { answers.at(-1)!([]) })
  await act(async () => { answers[0]([timed(9, 'Stale', '2026-11-11T10:00', '2026-11-11T11:00')]) })
  expect(heading()).toHaveTextContent('December 2026')
  expect(screen.queryByRole('button', { name: /Stale/ })).not.toBeInTheDocument()
})

const general = timed(50, 'Chimney sweep', '2026-10-15T10:00', '2026-10-15T11:00', { participantIds: [] })
const inFamilyColor = (url: string, generalColor: string) => {
  const account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: null, generalColor }
  return render(<MemoryRouter initialEntries={[url]}>
    <AccountContext.Provider value={{ account, setAccount: () => undefined, reload: async () => undefined }}><CalendarPage /></AccountContext.Provider></MemoryRouter>)
}

it('shows general appointments in the family\'s color for them and says "General"', async () => {
  clock()
  range([general, timed(51, 'Bins', '2026-10-14T07:00', '2026-10-14T08:00', { participantIds: [] }),
    timed(52, 'Delivery', '2026-10-14T12:00', '2026-10-14T13:00', { participantIds: [], location: 'Home' }),
    timed(53, 'Dentist', '2026-10-14T18:00', '2026-10-14T19:00', { participantIds: [2] })])
  let page = inFamilyColor('/calendar?day=open', 'teal')
  const month = await grid()
  expect(fillOf(entryOf('Chimney sweep', month))).toEqual([TEAL])
  expect(entryOf('Bins', month)).toHaveClass('over')
  expect((entryOf('Bins', month) as HTMLElement).style.getPropertyValue('--outline')).toBe(`linear-gradient(90deg, ${TEAL} 0% 100%)`)
  const note = (name: RegExp) => within(panel()).getByRole('button', { name }).querySelector('.row-text .row-note')!.textContent
  expect(within(panel()).getByRole('button', { name: /Delivery, general, at Home, ends in/ })).toHaveClass('running')
  expect(note(/Delivery/)).toMatch(/^General · Home, ends in/)
  expect(note(/Bins/)).toBe('General')
  // The color is Ben's as well; the text tells them apart.
  expect(fillOf(entryOf('Dentist', panel()))).toEqual([TEAL])
  expect(note(/Dentist/)).toMatch(/^Ben/)
  page.unmount()

  page = inFamilyColor('/calendar?view=week', 'teal')
  await screen.findByRole('group', { name: 'Week calendar' })
  expect(fillOf(button(/Chimney sweep/))).toEqual([TEAL])
  expect(button(/Chimney sweep/)).toHaveAccessibleName(/general$/)
  page.unmount()

  inFamilyColor('/calendar?view=agenda', 'graphite')
  const agenda = await screen.findByRole('list', { name: 'Agenda' })
  expect(fillOf(entryOf('Chimney sweep', agenda))).toEqual(['#1e2a4a'])
  expect(entryOf('Chimney sweep', agenda)).toHaveTextContent('General')
})

it('marks days with general appointments after the members in the narrow month, narrow week, and compact weeks', async () => {
  clock()
  const events = [timed(1, 'Dentist', '2026-10-15T09:00', '2026-10-15T10:00', { participantIds: [1] }), general, { ...general, appointmentId: 54 },
    timed(55, 'Bins', '2026-10-16T07:00', '2026-10-16T08:00', { participantIds: [] }),
    timed(56, 'Bins', '2026-10-06T07:00', '2026-10-06T08:00', { participantIds: [] }), timed(57, 'Judo', '2026-10-06T15:00', '2026-10-06T16:00', { participantIds: [3] })]
  range(events)
  const dots = (scope: Element) => [...scope.querySelectorAll('.dot')].map(dot => dot.className)
  let page = inFamilyColor('/calendar', 'sky')
  await grid()
  expect(dots(cell('2026-10-06').querySelector('.summary')!)).toEqual(['dot member-amber', 'dot member-sky'])
  page.unmount()

  setViewport(375)
  page = inFamilyColor('/calendar', 'sky')
  await grid()
  expect(dots(dayButton('2026-10-15'))).toEqual(['dot member-coral', 'dot member-sky'])
  expect(dayButton('2026-10-15')).toHaveAccessibleName('Thursday, 15 October 2026, 3 appointments for Anna, general')
  expect(dots(dayButton('2026-10-16'))).toEqual(['dot member-sky'])
  expect(dayButton('2026-10-16')).toHaveAccessibleName('Friday, 16 October 2026, 1 appointment, general')
  page.unmount()

  inFamilyColor('/calendar?view=week', 'sky')
  await screen.findByRole('group', { name: 'Week calendar' })
  expect(dots(dayButton('2026-10-15'))).toEqual(['dot member-coral', 'dot member-sky'])
  expect(dayButton('2026-10-15')).toHaveAccessibleName(/3 appointments for Anna, general$/)
})

it('saves without participants as general and preselects nobody, also in a family with one member', async () => {
  clock()
  vi.mocked(familyApi.list).mockResolvedValue([anna])
  range()
  const create = vi.spyOn(calendarApi, 'create').mockResolvedValue(general)
  renderAt('/calendar?date=2026-10-15')
  await grid()
  await userEvent.click(button('New appointment'))
  const dialog = screen.getByRole('dialog')
  const annaBox = within(dialog).getByRole('checkbox', { name: /Anna/ })
  expect(annaBox).not.toBeChecked()
  expect(within(dialog).getByText(/will be general/)).toBeInTheDocument()
  await userEvent.click(annaBox)
  expect(within(dialog).queryByText(/will be general/)).not.toBeInTheDocument()
  await userEvent.click(annaBox)
  await userEvent.type(within(dialog).getByRole('textbox', { name: 'Title' }), 'Chimney sweep')
  await userEvent.click(button('Save', within(dialog)))
  await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Chimney sweep', participantIds: [] })))
})

it('shows "General" in the details and assigns the appointment to a member', async () => {
  clock()
  setViewport(1440)
  const load = range([general])
  const update = vi.spyOn(calendarApi, 'update').mockImplementation(async () => {
    const assigned = { ...general, participantIds: [2], version: 4 }
    load.mockResolvedValue([assigned])
    return assigned
  })
  renderAt('/calendar?date=2026-10-15')
  await grid()
  await userEvent.click(within(panel()).getByRole('button', { name: /Chimney sweep/ }))
  expect(panel().querySelector('.detail-members')).toHaveTextContent(/^General$/)
  await userEvent.click(button('Edit', within(panel())))
  expect(within(panel()).getByText(/will be general/)).toBeInTheDocument()
  await userEvent.click(within(panel()).getByRole('checkbox', { name: /Ben/ }))
  await userEvent.click(button('Save', within(panel())))
  await waitFor(() => expect(update).toHaveBeenCalledWith(50, expect.objectContaining({ participantIds: [2], version: 3 })))
  const row = await within(panel()).findByRole('button', { name: /Chimney sweep, with Ben/ })
  expect(fillOf(row)).toEqual([TEAL])
})

it('shows a color of general appointments changed by voice without losing the editor\'s input', async () => {
  clock()
  setViewport(1440)
  range([general])
  const account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: null }
  const get = vi.spyOn(accountApi, 'get').mockResolvedValue({ ...account, generalColor: 'graphite' })
  render(<MemoryRouter initialEntries={['/calendar?date=2026-10-14&day=open']}><AccountProvider><CalendarPage /></AccountProvider></MemoryRouter>)
  const month = await grid()
  expect(fillOf(entryOf('Chimney sweep', month))).toEqual(['#1e2a4a'])
  await userEvent.click(button('New appointment'))
  await userEvent.type(title(), 'Haircut')
  get.mockResolvedValue({ ...account, generalColor: 'teal' })
  act(() => announceDataChanged())
  await waitFor(() => expect(fillOf(entryOf('Chimney sweep', month))).toEqual([TEAL]))
  expect(title()).toHaveValue('Haircut')
})

it('shows loading, a retryable error, and an empty period without an add button', async () => {
  const load = vi.spyOn(calendarApi, 'range').mockRejectedValueOnce(new Error('offline')).mockResolvedValue([])
  renderAt('/calendar?view=month&date=2026-11-03')
  expect(screen.getByRole('status')).toHaveTextContent('Loading appointments')
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded')
  await userEvent.click(button('Retry'))
  await grid()
  expect(screen.getByText('No appointments in this period.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /add appointment/i })).not.toBeInTheDocument()
  expect(load).toHaveBeenCalledTimes(2)
})

it('lets a family without members plan general appointments and links to adding members', async () => {
  clock()
  vi.mocked(familyApi.list).mockResolvedValue([])
  range([general])
  const create = vi.spyOn(calendarApi, 'create').mockResolvedValue(general)
  renderAt('/calendar?date=2026-10-15')
  await grid()
  expect(within(panel()).getByRole('button', { name: /Chimney sweep, general/ })).toBeInTheDocument()
  await userEvent.click(button('New appointment'))
  const dialog = screen.getByRole('dialog', { name: 'New appointment' })
  expect(within(dialog).getByRole('group', { name: 'Who' })).toHaveAccessibleDescription(/will be general/)
  await userEvent.type(within(dialog).getByRole('textbox', { name: 'Title' }), 'Bins')
  await userEvent.click(button('Save', within(dialog)))
  await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Bins', participantIds: [] })))
  expect(screen.getByText(/Add family members to assign appointments/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Go to Settings' }))
  expect(await screen.findByRole('heading', { name: 'Settings page' })).toBeInTheDocument()
})

it('starts a new appointment on the selected day, at the next full hour today and at 09:00 otherwise', async () => {
  clock()
  range()
  renderAt('/calendar?member=2')
  await grid()
  await userEvent.click(button('New appointment'))
  let dialog = screen.getByRole('dialog', { name: 'New appointment' })
  expect(within(dialog).getByLabelText('Date')).toHaveValue('2026-10-14')
  expect(within(dialog).getByLabelText('Start')).toHaveValue('14:00')
  expect(within(dialog).getByLabelText('End')).toHaveValue('15:00')
  expect(within(dialog).getByRole('checkbox', { name: /Ben/ })).toBeChecked()
  await userEvent.click(button('Close', within(dialog)))

  await userEvent.click(dayButton('2026-11-01'))
  await userEvent.click(button('New appointment'))
  dialog = screen.getByRole('dialog', { name: 'New appointment' })
  expect(within(dialog).getByLabelText('Date')).toHaveValue('2026-11-01')
  expect(within(dialog).getByLabelText('Start')).toHaveValue('09:00')
})

it('keeps the length when the start moves and saves an appointment past midnight', async () => {
  clock()
  range()
  const create = vi.spyOn(calendarApi, 'create').mockResolvedValue(series())
  renderAt('/calendar?date=2026-11-12')
  await grid()
  await userEvent.click(button('New appointment'))
  const dialog = screen.getByRole('dialog')
  const start = within(dialog).getByLabelText('Start')
  const end = within(dialog).getByLabelText('End')
  fireEvent.change(end, { target: { value: '10:30' } })
  fireEvent.change(start, { target: { value: '14:00' } })
  expect(end).toHaveValue('15:30')

  fireEvent.change(end, { target: { value: '17:00' } })
  fireEvent.change(start, { target: { value: '22:00' } })
  expect(within(dialog).getByLabelText('End date')).toHaveValue('2026-11-13')
  fireEvent.change(end, { target: { value: '01:00' } })
  await userEvent.type(within(dialog).getByRole('textbox', { name: 'Title' }), 'Night shift')
  await userEvent.click(within(dialog).getByRole('checkbox', { name: /Anna/ }))
  await userEvent.click(button('Save', within(dialog)))
  await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({
    startAt: '2026-11-12T21:00:00.000Z', endAt: '2026-11-13T00:00:00.000Z' })))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

it('offers end date, repeat, location, and notes on demand and validates inline', async () => {
  clock()
  range()
  const create = vi.spyOn(calendarApi, 'create')
  renderAt('/calendar')
  await grid()
  await userEvent.click(button('New appointment'))
  const dialog = screen.getByRole('dialog')
  for (const name of ['Repeat', 'Location', 'Notes', 'End date']) expect(within(dialog).queryByLabelText(name)).not.toBeInTheDocument()
  await userEvent.click(button('Add location', within(dialog)))
  expect(within(dialog).getByLabelText('Location')).toHaveFocus()
  await userEvent.click(button('Add end date', within(dialog)))
  fireEvent.change(within(dialog).getByLabelText('End date'), { target: { value: '2026-10-13' } })
  await userEvent.click(button('Add repeat', within(dialog)))
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Repeat' }), 'WEEKLY')
  await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Wednesday' }))
  await userEvent.clear(within(dialog).getByLabelText(/^Every/))
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Ends' }), 'count')
  await userEvent.clear(within(dialog).getByLabelText('Number of occurrences'))
  await userEvent.click(button('Save', within(dialog)))
  for (const text of ['Enter a title.', 'The end cannot be before the start.',
    'Repeat every 1 to 99 times.', 'Choose at least one weekday.', 'Enter 1 to 730 occurrences.']) {
    expect(within(dialog).getByText(text)).toBeInTheDocument()
  }
  expect(within(dialog).getByRole('textbox', { name: 'Title' })).toBeInvalid()
  expect(create).not.toHaveBeenCalled()
})

it('creates a weekly repeat on two weekdays with an end date', async () => {
  range()
  const create = vi.spyOn(calendarApi, 'create').mockResolvedValue(series())
  renderAt('/calendar?date=2026-11-03')
  await grid()
  await userEvent.click(button('New appointment'))
  const dialog = screen.getByRole('dialog')
  await userEvent.type(within(dialog).getByRole('textbox', { name: 'Title' }), 'Swimming')
  await userEvent.click(within(dialog).getByRole('checkbox', { name: /Ben/ }))
  await userEvent.click(button('Add repeat', within(dialog)))
  const repeat = within(dialog).getByRole('combobox', { name: 'Repeat' })
  expect(within(repeat).getAllByRole('option').map(option => option.textContent)).toEqual(['Does not repeat', 'Daily', 'Weekly', 'Monthly', 'Yearly'])
  await userEvent.selectOptions(repeat, 'WEEKLY')
  expect(within(dialog).getByRole('checkbox', { name: 'Tuesday' })).toBeChecked()
  await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Thursday' }))
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Ends' }), 'until')
  fireEvent.change(within(dialog).getByLabelText('Last date'), { target: { value: '2026-12-17' } })
  await userEvent.click(button('Save', within(dialog)))
  await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({
    recurrence: { frequency: 'WEEKLY', interval: 1, weekdays: ['TUESDAY', 'THURSDAY'], until: '2026-12-17', count: null } })))
})

/** Details and follow-up steps behave the same in the dialog and in the day panel. */
describe.each([['dialog', 1024], ['panel', 1440]] as const)('in the %s', (container, width) => {
  const flow = () => container === 'dialog' ? screen.getByRole('dialog') : panel()
  beforeEach(() => setViewport(width))
  const open = async (title: RegExp) => {
    await userEvent.click((await screen.findAllByRole('button', { name: title }))[0])
    expect(screen.queryByRole('dialog') !== null).toBe(container === 'dialog')
  }

  it('shows details and returns focus to the appointment', async () => {
    range([timed(1, 'Piano', '2026-11-03T15:00', '2026-11-03T16:00', { location: 'Music school', notes: 'Bring sheets' })])
    renderAt('/calendar?date=2026-11-03')
    await open(/Piano/)
    for (const text of ['Music school', 'Bring sheets', 'Anna']) expect(within(flow()).getAllByText(text).length).toBeGreaterThan(0)
    expect(screen.getByRole('grid')).toBeInTheDocument()
    const opener = container === 'dialog' ? within(panel()).getByRole('button', { name: /Piano/ }) : null
    await userEvent.click(button(container === 'dialog' ? 'Close' : 'Back', within(flow())))
    await waitFor(() => expect(opener ?? within(panel()).getByRole('button', { name: /Piano/ })).toHaveFocus())
  })

  it('confirms deletion, refreshes, and moves focus to a sensible place', async () => {
    const load = vi.spyOn(calendarApi, 'range').mockResolvedValueOnce([timed(1, 'Piano', '2026-11-03T15:00', '2026-11-03T16:00')]).mockResolvedValue([])
    const remove = vi.spyOn(calendarApi, 'remove').mockResolvedValue({} as never)
    renderAt('/calendar?date=2026-11-03')
    await open(/Piano/)
    await userEvent.click(button('Delete', within(flow())))
    expect(screen.getByText(/This cannot be undone/)).toBeInTheDocument()
    expect(remove).not.toHaveBeenCalled()
    await userEvent.click(button('Delete appointment'))
    await waitFor(() => expect(remove).toHaveBeenCalledWith(1, 3))
    await waitFor(() => expect(screen.queryByRole('button', { name: /Piano/ })).not.toBeInTheDocument())
    expect(load).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(document.activeElement).not.toBe(document.body))
  })

  it('explains a conflict and reloads the changed appointment', async () => {
    const stale = timed(1, 'Piano', '2026-11-03T15:00', '2026-11-03T16:00')
    vi.spyOn(calendarApi, 'range').mockResolvedValueOnce([stale]).mockResolvedValue([{ ...stale, title: 'Piano lesson', version: 4 }])
    vi.spyOn(calendarApi, 'update').mockRejectedValue(new AxiosError('conflict', '409', undefined, undefined, { status: 409 } as never))
    renderAt('/calendar?date=2026-11-03&member=1')
    await open(/Piano/)
    await userEvent.click(button('Edit', within(flow())))
    await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), '!')
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('changed on another device')
    await userEvent.click(button('Reload appointment'))
    expect(await within(flow()).findByRole('heading', { level: 2, name: 'Piano lesson' })).toBeInTheDocument()
    expect(where().get('member')).toBe('1')
  })

  const openSeries = async () => {
    const occurrence = series({ occurrenceDate: '2026-11-17', startAt: '2026-11-17T16:00:00+01:00', endAt: '2026-11-17T17:00:00+01:00' })
    range([occurrence])
    vi.spyOn(calendarApi, 'get').mockResolvedValue(series())
    renderAt('/calendar?date=2026-11-17')
    await open(/Swimming/)
    expect(within(flow()).getByText(/Repeats every week/)).toBeInTheDocument()
    await waitFor(() => expect(button('Edit', within(flow()))).toBeEnabled())
  }
  const edit = () => userEvent.click(button('Edit', within(flow())))
  const retitle = async (title: string) => {
    await userEvent.clear(screen.getByRole('textbox', { name: 'Title' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), title)
  }

  it('lets the user cancel the scope choice and renames the whole series without moving it', async () => {
    await openSeries()
    const update = vi.spyOn(calendarApi, 'update').mockResolvedValue(series())
    await edit()
    await retitle('Swim training')
    await userEvent.click(button('Save'))
    expect(screen.getByText(/Which appointments should the change apply to/)).toBeInTheDocument()
    expect(button('This occurrence')).toHaveFocus()
    await userEvent.click(button('Cancel'))
    expect(update).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Swim training')
    await userEvent.click(button('Save'))
    await userEvent.click(button('All occurrences'))
    await waitFor(() => expect(update).toHaveBeenCalledWith(10, expect.objectContaining({
      title: 'Swim training', startAt: '2026-11-03T15:00:00.000Z', endAt: '2026-11-03T16:00:00.000Z', version: 4 }), 'all'))
  })

  it('edits one occurrence, and warns before a schedule change resets the series', async () => {
    await openSeries()
    const update = vi.spyOn(calendarApi, 'update').mockResolvedValue(series())
    await edit()
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: '15:00' } })
    await userEvent.click(button('Save'))
    await userEvent.click(button('All occurrences'))
    expect(screen.getByRole('alert')).toHaveTextContent('resets individually changed or deleted occurrences')
    await userEvent.click(button('Back to editing'))
    expect(update).not.toHaveBeenCalled()
    await userEvent.click(button('Save'))
    await userEvent.click(button('This occurrence'))
    await waitFor(() => expect(update).toHaveBeenCalledWith(10, expect.objectContaining({
      recurrence: null, version: 4, startAt: '2026-11-17T14:00:00.000Z', endAt: '2026-11-17T15:00:00.000Z' }), 'this', '2026-11-17'))
  })

  it('deletes one occurrence or the series after the user picks the scope', async () => {
    await openSeries()
    const remove = vi.spyOn(calendarApi, 'remove').mockResolvedValue({} as never)
    await userEvent.click(button('Delete', within(flow())))
    await userEvent.click(button('Cancel'))
    expect(remove).not.toHaveBeenCalled()
    await userEvent.click(button('Delete', within(flow())))
    expect(button('Delete all occurrences')).toHaveTextContent('Delete all occurrences')
    await userEvent.click(button('Delete this occurrence'))
    await waitFor(() => expect(remove).toHaveBeenCalledWith(10, 4, 'this', '2026-11-17'))
  })
})

it('selects the day an appointment was moved to after saving', async () => {
  clock()
  setViewport(1440)
  const piano = timed(1, 'Piano', '2026-10-14T15:00', '2026-10-14T16:00')
  vi.spyOn(calendarApi, 'range').mockResolvedValueOnce([piano]).mockResolvedValue([timed(1, 'Piano', '2026-10-16T15:00', '2026-10-16T16:00', { version: 4 })])
  vi.spyOn(calendarApi, 'update').mockResolvedValue(piano)
  renderAt('/calendar')
  await userEvent.click((await screen.findAllByRole('button', { name: /Piano/ }))[0])
  await userEvent.click(button('Edit', within(panel())))
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveFocus()
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-10-16' } })
  await userEvent.click(button('Save'))
  await waitFor(() => expect(where().get('date')).toBe('2026-10-16'))
  expect(within(panel()).getByRole('button', { name: /Piano/ })).toBeInTheDocument()
})

async function typeInPanel() {
  clock()
  setViewport(1440)
  const load = range()
  renderAt('/calendar')
  await grid()
  await userEvent.click(button('New appointment'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await userEvent.type(screen.getByRole('textbox', { name: 'Title' }), 'Haircut')
  return load
}
const title = () => screen.getByRole('textbox', { name: 'Title' })

it('asks before another day, another new appointment, Escape, or Back replaces typed input', async () => {
  await typeInPanel()
  for (const leave of [
    () => userEvent.click(dayButton('2026-10-16')),
    () => userEvent.click(button('New appointment')),
    () => userEvent.type(title(), '{Escape}'),
    () => userEvent.click(button('Back')),
  ]) {
    await leave()
    const question = screen.getByRole('dialog', { name: 'Discard changes?' })
    await userEvent.click(button('Keep editing', within(question)))
    expect(title()).toHaveValue('Haircut')
  }
  await userEvent.click(dayButton('2026-10-16'))
  await userEvent.click(button('Discard changes'))
  expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument()
  expect(where().get('date')).toBe('2026-10-16')
})

it('keeps the editor while the period, view, filter, voice data, or shown date changes', async () => {
  const load = await typeInPanel()
  await userEvent.click(button('Next period'))
  await waitFor(() => expect(heading()).toHaveTextContent('November 2026'))
  await userEvent.click(button('Week'))
  await userEvent.click(button('Anna'))
  const before = load.mock.calls.length
  act(() => announceDataChanged())
  await waitFor(() => expect(load.mock.calls.length).toBeGreaterThan(before))
  act(() => goTo('/calendar?date=2027-02-02'))
  await waitFor(() => expect(heading()).toHaveTextContent('February 2027'))
  expect(title()).toHaveValue('Haircut')
  await userEvent.click(button('Cancel'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument()
})

it('closes the day behind a button that fades out and stays reachable by keyboard', async () => {
  clock()
  setViewport(1440)
  range()
  renderAt('/calendar')
  await grid()
  const close = button('Close day')
  expect(close).toHaveClass('faded')
  fireEvent.pointerDown(within(panel()).getByRole('heading', { name: 'Wed, 14 October' }))
  expect(close).not.toHaveClass('faded')
  await act(() => vi.advanceTimersByTimeAsync(3100))
  expect(close).toHaveClass('faded')

  close.focus()
  await userEvent.keyboard('{Enter}')
  expect(where().get('day')).toBeNull()
  expect(within(panel()).getByRole('heading', { name: '13:10' })).toBeInTheDocument()
  expect(document.querySelectorAll('.selected')).toHaveLength(0)
  expect(dayButton('2026-10-14')).toHaveFocus()
  await userEvent.click(dayButton('2026-10-16'))
  expect(where().get('day')).toBe('open')
  expect(panel()).toHaveTextContent('In 2 days')

  within(panel()).getByRole('button', { name: 'Previous day' }).focus()
  await userEvent.keyboard('{Escape}')
  expect(where().get('day')).toBeNull()
  await userEvent.click(button('New appointment'))
  expect(screen.getByLabelText('Date')).toHaveValue('2026-10-14')
  expect(screen.queryByRole('button', { name: 'Close day' })).not.toBeInTheDocument()
})

it('shows the time and weather until a day is selected', async () => {
  clock()
  range()
  renderAt('/calendar?date=2026-10-16', true)
  await grid()
  expect(within(panel()).getByRole('heading', { name: '13:10' })).toBeInTheDocument()
  expect(document.querySelectorAll('.selected')).toHaveLength(0)
  await userEvent.click(dayButton('2026-10-16'))
  expect(where().get('day')).toBe('open')
  expect(within(panel()).getByRole('heading', { name: 'Fri, 16 October' })).toBeInTheDocument()
})

it('closes an unused day after the pause, but not a used one or an editor', async () => {
  clock()
  range()
  renderAt('/calendar')
  await grid()
  const open = () => within(panel()).queryByRole('heading', { name: 'Wed, 14 October' })
  await act(() => vi.advanceTimersByTimeAsync(40000))
  fireEvent.pointerDown(document.body)
  await act(() => vi.advanceTimersByTimeAsync(40000))
  expect(open()).toBeInTheDocument()
  // Moving the mouse does not count: the pause ends although it moved.
  fireEvent.pointerMove(document.body)
  await act(() => vi.advanceTimersByTimeAsync(21000))
  expect(open()).not.toBeInTheDocument()
  await userEvent.click(dayButton('2026-10-14'))

  within(panel()).getByRole('button', { name: 'Next day' }).focus()
  await act(() => vi.advanceTimersByTimeAsync(61000))
  expect(where().get('day')).toBeNull()
  expect(within(panel()).getByRole('heading', { name: /^13:1/ })).toHaveFocus()

  await userEvent.click(button('New appointment'))
  await userEvent.type(screen.getByLabelText('Title'), 'Typed')
  await act(() => vi.advanceTimersByTimeAsync(120000))
  expect(screen.getByLabelText('Title')).toHaveValue('Typed')
})

it.each([['panel', 1440], ['dialog', 1024]])('closes unused details in the %s together with the day', async (_, width) => {
  clock()
  setViewport(width as number)
  range([timed(1, 'Piano', '2026-10-14T15:00', '2026-10-14T16:00')])
  renderAt('/calendar')
  await userEvent.click(await within(await screen.findByRole('complementary', { name: 'Selected day' })).findByRole('button', { name: /Piano/ }))
  expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  await act(() => vi.advanceTimersByTimeAsync(61000))
  expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(where().get('day')).toBeNull()
  expect(within(panel()).getByRole('heading', { name: /^13:1/ })).toBeInTheDocument()
})

it('keeps the day of the narrow week marked and uses it for a new appointment', async () => {
  clock()
  setViewport(375)
  range()
  renderAt('/calendar?view=week', true)
  await userEvent.click(await screen.findByRole('button', { name: 'Next period' }))
  await waitFor(() => expect(dayButton('2026-10-21')).toHaveAttribute('aria-pressed', 'true'))
  await userEvent.click(button('New appointment'))
  expect(screen.getByLabelText('Date')).toHaveValue('2026-10-21')
})

it('starts the pause again when another day is shown without any input', async () => {
  clock()
  range()
  renderAt('/calendar')
  await grid()
  await act(() => vi.advanceTimersByTimeAsync(55000))
  await act(async () => goTo('/calendar?date=2026-10-16&day=open'))
  await act(() => vi.advanceTimersByTimeAsync(30000))
  expect(within(panel()).getByRole('heading', { name: 'Fri, 16 October' })).toBeInTheDocument()
})

it('keeps an unused day open when the family chose never', async () => {
  clock()
  range()
  render(<AccountContext.Provider value={{ account: { email: 'f@example.com', timeZone: 'Europe/Berlin', dayPanelSeconds: 0 }, setAccount: () => {}, reload: async () => {} }}>
    <MemoryRouter initialEntries={['/calendar?day=open']}><CalendarPage /></MemoryRouter></AccountContext.Provider>)
  await grid()
  await act(() => vi.advanceTimersByTimeAsync(3600000))
  expect(within(panel()).getByRole('heading', { name: 'Wed, 14 October' })).toBeInTheDocument()
})

it('orders the day header as previous, next, date, and close', async () => {
  clock()
  setViewport(1440)
  range()
  renderAt('/calendar')
  await grid()
  const header = panel().querySelector<HTMLElement>('.day-header')!
  expect(within(within(header).getByRole('group', { name: 'Day' })).getAllByRole('button').map(item => item.getAttribute('aria-label')))
    .toEqual(['Previous day', 'Next day'])
  expect([...header.children].map(part => part.className.split(' ')[0])).toEqual(['stepper', 'day-title', 'icon-button'])
  expect(header.querySelector('.day-title')).toHaveTextContent(/^Wed, 14 OctoberToday, /)
  expect(header.lastElementChild).toHaveAccessibleName('Close day')
})

it('starts the agenda with the day closed on wide viewports, and a date opens it', async () => {
  clock()
  setViewport(1440)
  range([timed(1, 'Piano', '2026-10-16T15:00', '2026-10-16T16:00')])
  renderAt('/calendar?view=agenda')
  await screen.findByRole('list', { name: 'Agenda' })
  expect(within(panel()).getByRole('heading', { name: '13:10' })).toBeInTheDocument()
  await userEvent.click(button(/^Friday, 16 October 2026, 1 appointment/))
  expect(within(panel()).getByRole('heading', { name: 'Fri, 16 October' })).toBeInTheDocument()
})

it('restores the selected day when the user goes back in the history', async () => {
  clock()
  range()
  renderAt('/calendar')
  await grid()
  await userEvent.click(dayButton('2026-10-16'))
  act(() => goTo(-1))
  await waitFor(() => expect(cell('2026-10-14')).toHaveClass('selected'))
  expect(cell('2026-10-16')).not.toHaveClass('selected')
})

it('opens, goes back, saves, and deletes in the day panel with the keyboard alone', async () => {
  clock()
  setViewport(1440)
  const piano = timed(1, 'Piano', '2026-10-14T15:00', '2026-10-14T16:00')
  vi.spyOn(calendarApi, 'range').mockResolvedValue([piano])
  const update = vi.spyOn(calendarApi, 'update').mockResolvedValue(piano)
  const remove = vi.spyOn(calendarApi, 'remove').mockResolvedValue({} as never)
  renderAt('/calendar')
  await grid()
  const row = () => within(panel()).getByRole('button', { name: /Piano/ })
  const press = async (element: HTMLElement) => { element.focus(); await userEvent.keyboard('{Enter}') }

  await press(row())
  expect(screen.queryByRole('button', { name: 'Close day' })).not.toBeInTheDocument()
  await press(button('Back', within(panel())))
  await waitFor(() => expect(row()).toHaveFocus())

  await userEvent.keyboard('{Enter}')
  await press(button('Edit', within(panel())))
  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveFocus()
  expect(screen.queryByRole('button', { name: 'Close day' })).not.toBeInTheDocument()
  await userEvent.keyboard('!{Enter}')
  await waitFor(() => expect(update).toHaveBeenCalled())
  await waitFor(() => expect(row()).toBeInTheDocument())
  expect(panel()).toContainElement(document.activeElement as HTMLElement)

  await press(row())
  await press(button('Delete', within(panel())))
  await press(button('Delete appointment'))
  await waitFor(() => expect(remove).toHaveBeenCalledWith(1, 3))
  await waitFor(() => expect(panel()).toContainElement(document.activeElement as HTMLElement))
})

it('paints the days of every view in the family\'s colors', async () => {
  clock()
  range()
  const account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: null,
    dayColors: { past: 'gray', today: 'teal', coming: 'white', selected: 'rose' } }
  for (const view of ['month', 'week', 'agenda']) {
    const page = render(<MemoryRouter initialEntries={[`/calendar?view=${view}`]}>
      <AccountContext.Provider value={{ account, setAccount: () => undefined, reload: async () => undefined }}>
        <CalendarPage /></AccountContext.Provider></MemoryRouter>)
    const style = page.container.querySelector<HTMLElement>('.calendar-page')!.style
    expect(style.getPropertyValue('--day-today')).toBe('#e1eae7')
    expect(style.getPropertyValue('--today-accent')).toBe('#116653')
    expect(style.getPropertyValue('--selected-frame')).toBe('#a53059')
    page.unmount()
  }
})
