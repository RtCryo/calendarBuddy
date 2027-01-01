/** The calendar of windows of 1200 px or less, inside the shell, so that history and menu are real. */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Account, type Appointment } from '../api/calendar'
import { AppRoutes } from '../App'
import { resetSession } from '../auth/session'
import { resetViewport, setViewport, signIn } from '../test-utils'
import { announceConversation } from '../voice/changes'
import { resetWeatherCache } from '../weather/openMeteo'

/** Wednesday, 14 October 2026, 13:10 in Berlin. */
const NOW = '2026-10-14T11:10:00Z'
const berlin = { name: 'Berlin, Germany', latitude: 52.52, longitude: 13.41 }
const forecast = {
  current: { temperature_2m: 14.2, weather_code: 2 },
  hourly: { time: [], temperature_2m: [], weather_code: [] },
  daily: { time: ['2026-10-14'], weather_code: [2], temperature_2m_max: [15], temperature_2m_min: [9] },
}
const family = ['Anna', 'Ben', 'Leo', 'Mia', 'Tom', 'Uma'].map((name, index) => ({ id: index + 1, name, color: 'teal' }))
const piano: Appointment = {
  appointmentId: 1, occurrenceDate: '2026-10-14', seriesId: null, recurring: false, title: 'Piano', location: null, notes: null,
  allDay: false, startAt: '2026-10-14T15:00:00+02:00', endAt: '2026-10-14T16:00:00+02:00', startDate: null, endDate: null,
  participantIds: [1], recurrence: null, version: 3,
}

let request: ReturnType<typeof vi.fn>
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date(NOW))
  setViewport(961)
  request = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(forecast) } as Response))
  vi.stubGlobal('fetch', request)
})
afterEach(() => {
  cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers()
  resetViewport(); resetWeatherCache(); resetSession(); localStorage.clear()
})

let goTo: (to: string | number) => void
function Where() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => { goTo = to => void navigate(to as string) })
  return <div data-testid="where">{location.pathname}{location.search}</div>
}

async function open(url = '/calendar', account: Partial<Account> = {}, members = family.slice(0, 3), state?: unknown) {
  signIn('token', 'family@example.com', 86_400)
  vi.spyOn(accountApi, 'get').mockResolvedValue({ email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: berlin, ...account })
  vi.spyOn(familyApi, 'list').mockResolvedValue(members)
  vi.spyOn(calendarApi, 'range').mockResolvedValue([piano])
  const [pathname, search] = url.split('?')
  // An earlier page, so that Back has somewhere to go.
  render(<MemoryRouter initialEntries={['/start', { pathname, search: search && `?${search}`, state }]} initialIndex={1}>
    <Where /><AppRoutes /></MemoryRouter>)
  if (pathname === '/calendar') await screen.findByRole('grid')
}
const at = () => screen.getByTestId('where').textContent!
const later = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const back = async () => { await act(async () => goTo(-1)); await later(0) }
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const dayButton = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"]`)!
const sheet = () => screen.queryByRole('dialog')
const backdrop = () => screen.getByRole('dialog').parentElement!
const pressOutside = () => userEvent.click(backdrop())
const idle = () => screen.queryByRole('region', { name: 'Time and weather' })
const title = () => screen.getByRole('textbox', { name: 'Title' })

// Menu

it.each([961, 601, 360])('shows no sidebar at %i px, and the menu holds all of it', async width => {
  setViewport(width)
  await open()
  expect(document.querySelector('.sidebar')).not.toBeInTheDocument()
  await press('Open menu')
  const menu = screen.getByRole('dialog', { name: 'Menu' })
  expect(within(menu).getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
  expect(within(menu).getByText('family@example.com')).toBeInTheDocument()
  expect(within(menu).getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
  expect(within(menu).queryByRole('button', { name: /sidebar/ })).not.toBeInTheDocument()
  expect(menu).toContainElement(document.activeElement as HTMLElement)
})

it.each([['a press outside', pressOutside], ['Escape', () => userEvent.keyboard('{Escape}')],
  ['Back', back], ['its close button', () => press('Close menu')]])('closes the menu with %s, and Back does not open it', async (_, close) => {
  await open('/calendar?view=month')
  await press('Open menu')
  await close()
  await waitFor(() => expect(sheet()).not.toBeInTheDocument())
  expect(at()).toBe('/calendar?view=month')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus())
  await back()
  expect(at()).toBe('/start')
})

it('leaves no menu entry behind a followed link', async () => {
  await open()
  await press('Open menu')
  await userEvent.click(screen.getByRole('link', { name: 'Settings' }))
  expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
  expect(sheet()).not.toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: 'Open menu' })).toHaveLength(1)
  await back()
  expect(at()).toBe('/calendar')
  expect(sheet()).not.toBeInTheDocument()
})

it('only closes the menu for the link of the shown page', async () => {
  await open('/calendar?view=week&member=1').catch(() => undefined)
  await press('Open menu')
  await userEvent.click(screen.getByRole('link', { name: 'Calendar' }))
  await waitFor(() => expect(sheet()).not.toBeInTheDocument())
  expect(at()).toBe('/calendar?view=week&member=1')
})

it('has the menu button on the not-found page', async () => {
  await open('/nope')
  await screen.findByRole('heading', { name: 'Page not found' })
  expect(screen.getAllByRole('button', { name: 'Open menu' })).toHaveLength(1)
})

it('starts with the menu closed after a reload, and keeps the stored sidebar choice', async () => {
  localStorage.setItem('calendarbuddy.sidebar-collapsed', 'yes')
  await open('/calendar', {}, undefined, { layer: 'menu', depth: 1 })
  expect(sheet()).not.toBeInTheDocument()
  await press('Open menu')
  expect(document.querySelector('.app-shell')).not.toHaveClass('collapsed')
  expect(localStorage.getItem('calendarbuddy.sidebar-collapsed')).toBe('yes')
})

// Line and bar

it('shows period, weather, and time at the top, and one bar with all controls', async () => {
  await open('/calendar', { dayPanelSeconds: 0 })
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('October 2026')
  const now = await screen.findByRole('button', { name: '13:10, 14° Celsius, Partly cloudy, show time and weather' })
  expect(now).toHaveTextContent('14°13:10')
  for (const name of ['Open menu', 'Show: Whole family', 'Previous period', 'Today', 'Next period', 'Month', 'Week', 'Agenda', 'New appointment']) {
    expect(within(document.querySelector<HTMLElement>('.calendar-bar')!).getByRole('button', { name })).toBeInTheDocument()
  }
  expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true')
  await later(60000)
  expect(screen.getByRole('button', { name: /^13:11/ })).toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(1)
  await later(29 * 60000)
  expect(request).toHaveBeenCalledTimes(2)
})

it('shows the time alone without a place and without weather', async () => {
  await open('/calendar', { weatherPlace: null })
  expect(screen.getByRole('button', { name: '13:10, show time and weather' })).toHaveTextContent('13:10')
  expect(request).not.toHaveBeenCalled()
  cleanup(); resetSession()
  request.mockImplementation(() => Promise.reject(new Error('offline')))
  await open()
  await later(1000)
  expect(screen.getByRole('button', { name: '13:10, show time and weather' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('shows initials for the family, counts those that do not fit, and filters by a choice', async () => {
  await open('/calendar', {}, family)
  const button = screen.getByRole('button', { name: 'Show: Whole family' })
  expect(button).toHaveTextContent('AB+4')
  await userEvent.click(button)
  const group = screen.getByRole('group', { name: 'Show' })
  expect(within(group).getByRole('button', { name: /Whole family/ })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(within(group).getByRole('button', { name: /Anna/ }))
  expect(screen.queryByRole('group', { name: 'Show' })).not.toBeInTheDocument()
  expect(at()).toBe('/calendar?member=1')
  expect(screen.getByRole('button', { name: 'Show: Anna' })).toHaveTextContent(/^A$/)
  await press('Show: Anna')
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('group', { name: 'Show' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Show: Anna' })).toHaveFocus()
})

it('works without family members', async () => {
  await open('/calendar', {}, [])
  await press('Show: Whole family')
  expect(within(screen.getByRole('group', { name: 'Show' })).getAllByRole('button')).toHaveLength(1)
})

it.each([961, 601, 360])('has every control as an icon without text at %i px', async width => {
  setViewport(width)
  await open()
  const bar = document.querySelector<HTMLElement>('.calendar-bar')!
  for (const button of bar.querySelectorAll('.icon-button')) expect(button.textContent).toBe(button.getAttribute('aria-label') === 'Today' ? '14' : '')
  await press('Week')
  expect(at()).toBe('/calendar?view=week')
})

const swipe = (x: number, y = 0, pointerType = 'touch') => {
  const from = { pointerId: 1, isPrimary: true, pointerType, clientX: 400, clientY: 300 }
  fireEvent(document.querySelector('.month-grid,.week-wrap,.agenda-list')!, pointer('pointerdown', from))
  fireEvent(window, pointer('pointerup', { ...from, clientX: 400 + x, clientY: 300 + y }))
}
// jsdom's pointer events drop the coordinates.
const pointer = (type: string, values: object) => Object.assign(new Event(type, { bubbles: true }), values)

it('turns to the next and the previous period with a finger, like the buttons', async () => {
  await open()
  swipe(-120)
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('November 2026'))
  swipe(120)
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('October 2026'))
})

it('does not turn for a short, a steep, or a mouse movement', async () => {
  await open()
  const before = at()
  swipe(-40); swipe(-120, 90); swipe(-120, 0, 'mouse')
  expect(at()).toBe(before)
})

it('shows titles from 600 px and dots below', async () => {
  for (const [width, titles] of [[961, true], [601, true], [599, false]] as const) {
    setViewport(width)
    await open()
    const grid = screen.getByRole('grid')
    expect(within(grid).queryByText('Piano') !== null, `${width}`).toBe(titles)
    cleanup(); resetSession()
  }
})

it('centers the current week with Today without covering the calendar', async () => {
  await open('/calendar?date=2027-03-10')
  await press('Today')
  await waitFor(() => expect(at()).toBe('/calendar'))
  expect(sheet()).not.toBeInTheDocument()
})

// Sheet

const openDay = async (date = '2026-10-14') => {
  await userEvent.click(dayButton(date))
  return screen.findByRole('dialog')
}
const openDetails = async () => {
  await openDay()
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Piano/ }))
  await screen.findByRole('button', { name: 'Edit' })
}

it.each([['a press outside', pressOutside], ['Escape', () => userEvent.keyboard('{Escape}')],
  ['Back', back], ['its close button', () => press('Close day')]])('closes the day with %s, and Back does not open it again', async (_, close) => {
  await open()
  const dialog = await openDay('2026-10-16')
  expect(dialog).toHaveAccessibleName('Fri, 16 October')
  expect(within(dialog).getByRole('button', { name: 'Close day' })).not.toHaveClass('faded')
  await close()
  await waitFor(() => expect(sheet()).not.toBeInTheDocument())
  expect(at()).toBe('/calendar')
  await back()
  expect(at()).toBe('/start')
})

it('steps through days without a history entry for each', async () => {
  await open()
  await openDay()
  for (let count = 0; count < 3; count++) await press('Next day')
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Sat, 17 October')
  await back()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar')
})

it('goes back from details to the day, and then to the calendar', async () => {
  await open()
  await openDetails()
  await back()
  expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Wed, 14 October')
  await back()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar')
})

it.each([['a press outside', pressOutside], ['Escape', () => userEvent.keyboard('{Escape}')]])
  ('closes day and details together with %s', async (_, close) => {
    await open()
    await openDetails()
    await close()
    await waitFor(() => expect(sheet()).not.toBeInTheDocument())
    expect(at()).toBe('/calendar')
    await back()
    expect(at()).toBe('/start')
  })

it('returns from details to the day with its Back button', async () => {
  await open()
  await openDetails()
  await press('Back')
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Wed, 14 October')
  await back()
  expect(at()).toBe('/calendar')
  expect(sheet()).not.toBeInTheDocument()
})

it('ignores a press outside while editing, and a drag out of the card', async () => {
  await open()
  await openDetails()
  await press('Edit')
  await userEvent.type(title(), '!')
  await pressOutside()
  expect(title()).toHaveValue('Piano!')
  expect(backdrop()).not.toHaveClass('reading')
  await press('Cancel')
  fireEvent.pointerDown(screen.getByRole('dialog'))
  fireEvent.click(backdrop())
  expect(sheet()).toBeInTheDocument()
  expect(backdrop()).toHaveClass('reading')
})

it('asks on Back with typed input, keeps it when declined, and goes to the day when accepted', async () => {
  await open()
  await openDetails()
  await press('Edit')
  await userEvent.type(title(), '!')
  await back()
  await press('Keep editing')
  expect(title()).toHaveValue('Piano!')
  await back()
  await press('Discard changes')
  await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Title' })).not.toBeInTheDocument())
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Wed, 14 October')
  await back()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar')
})

it('opens a new appointment without a day, and closing it shows the calendar', async () => {
  await open()
  await press('New appointment')
  expect(screen.getByRole('dialog')).toHaveAccessibleName('New appointment')
  await press('Close')
  await waitFor(() => expect(sheet()).not.toBeInTheDocument())
  expect(at()).toBe('/calendar')
  await back()
  expect(at()).toBe('/start')
})

it('opens the day of a saved appointment, and moves the calendar for another period', async () => {
  await open()
  vi.spyOn(calendarApi, 'create').mockResolvedValue(piano)
  await press('New appointment')
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2027-02-03' } })
  await userEvent.type(title(), 'Trip')
  await press('Save')
  expect(await screen.findByRole('dialog', { name: 'Wed, 3 February' })).toBeInTheDocument()
  expect(at()).toBe('/calendar?date=2027-02-03&day=open')
  await back()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar?date=2027-02-03')
  await back()
  expect(at()).toBe('/start')
})

it('keeps the shown period when the saved day lies in it', async () => {
  await open()
  vi.spyOn(calendarApi, 'update').mockResolvedValue(piano)
  await openDetails()
  await press('Edit')
  await userEvent.type(title(), '!')
  await press('Save')
  // The sheet of before is replaced once the history has gone back.
  await act(() => new Promise(done => setTimeout(done, 100)))
  expect(await screen.findByRole('dialog', { name: 'Wed, 14 October' })).toBeInTheDocument()
  await back()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar')
})

it('shows an open day after a reload and from a link, and closing leaves it closed', async () => {
  for (const state of [undefined, { layer: 'day', depth: 1 }]) {
    await open('/calendar?day=open', {}, undefined, state)
    expect(sheet()).toBeInTheDocument()
    if (!state) await press('Close day')
    else cleanup()
    if (!state) {
      await waitFor(() => expect(sheet()).not.toBeInTheDocument())
      expect(at()).toBe('/calendar')
      cleanup()
    }
    resetSession()
  }
})

it('closes a day shown by the voice assistant over an open one, and Back does not bring either back', async () => {
  await open()
  await openDay()
  await act(async () => goTo('/calendar?date=2026-10-20&day=open'))
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Tue, 20 October')
  await press('Close day')
  await waitFor(() => expect(sheet()).not.toBeInTheDocument())
  expect(at()).toBe('/calendar')
  await back()
  expect(at()).toBe('/start')
})

// Idle screen

it.each(['', '?view=week', '?view=agenda'])('appears after the pause in /calendar%s', async search => {
  signIn()
  if (search) await open(`/calendar${search}`).catch(() => undefined)
  else await open()
  expect(idle()).not.toBeInTheDocument()
  await later(61000)
  expect(idle()).toHaveTextContent('13:11')
  expect(idle()).toHaveTextContent('Wednesday, 14 October')
  expect(idle()).toHaveTextContent('Partly cloudy')
  expect(idle()).toHaveTextContent('9° to 15° today')
  expect(idle()).toHaveTextContent('Berlin, Germany')
  expect(within(idle()!).getByRole('button', { name: /show the calendar/ })).toHaveFocus()
})

it('marks the time and weather for a focus outline only once Tab is pressed there', async () => {
  await open()
  await later(61000)
  expect(idle()).not.toHaveAttribute('data-tabbed')
  await userEvent.tab()
  expect(idle()).toHaveAttribute('data-tabbed')
})

it('does not appear during a conversation, but after the pause that follows it', async () => {
  await open()
  act(() => announceConversation(true))
  await later(200000)
  expect(idle()).not.toBeInTheDocument()
  act(() => announceConversation(false))
  await later(50000)
  expect(idle()).not.toBeInTheDocument()
  await later(11000)
  expect(idle()).toBeInTheDocument()
})

it('closes the day, details, and the menu, and a press shows the calendar as it was', async () => {
  await open('/calendar?member=1')
  await openDetails()
  await later(61000)
  expect(idle()).toBeInTheDocument()
  expect(sheet()).not.toBeInTheDocument()
  expect(at()).toBe('/calendar?member=1')
  expect(document.querySelector('.calendar-body')).toHaveAttribute('inert')
  await userEvent.click(idle()!)
  expect(idle()).not.toBeInTheDocument()
  expect(sheet()).not.toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())

  await press('Open menu')
  await later(61000)
  expect(idle()).toBeInTheDocument()
  expect(sheet()).not.toBeInTheDocument()
  await userEvent.keyboard('{Escape}')
  expect(idle()).not.toBeInTheDocument()
  await back()
  expect(at()).toBe('/start')
})

it('never appears over the editor or with never, but opens from the top line', async () => {
  await open()
  await press('New appointment')
  await later(120000)
  expect(idle()).not.toBeInTheDocument()
  cleanup(); resetSession()

  await open('/calendar', { dayPanelSeconds: 0 })
  await later(120000)
  expect(idle()).not.toBeInTheDocument()
  await press(/show time and weather/)
  expect(idle()).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(idle()).not.toBeInTheDocument()
})

it('gives way to a day shown by the voice assistant', async () => {
  await open()
  await later(61000)
  await act(async () => goTo('/calendar?date=2026-10-15&day=open'))
  expect(idle()).not.toBeInTheDocument()
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Thu, 15 October')
})

it('keeps the weather link and the choice of a place working', async () => {
  await open()
  await press(/show time and weather/)
  await userEvent.click(within(idle()!).getByRole('link', { name: 'Weather data by Open-Meteo.com' }))
  expect(idle()).toBeInTheDocument()
  cleanup(); resetSession()

  await open('/calendar', { weatherPlace: null })
  await press(/show time and weather/)
  await press('Choose a place')
  await userEvent.click(screen.getByRole('textbox', { name: 'Town or city' }))
  expect(idle()).toBeInTheDocument()
  await later(120000)
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})

it('stays a calendar with its panel above 1200 px', async () => {
  setViewport(1400)
  await open()
  await later(120000)
  expect(idle()).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
  expect(document.querySelector('.calendar-bar')).not.toBeInTheDocument()
  expect(document.querySelector('.sidebar')).toBeInTheDocument()
})
