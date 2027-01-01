import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi } from '../api/calendar'
import { AppRoutes } from '../App'
import { resetSession } from '../auth/session'
import { fakeAuth, resetViewport, setViewport } from '../test-utils'
import { resetWeatherCache } from '../weather/openMeteo'
import { en } from './en'
import { languages } from './language'
import { account, berlin, fakeWeather, forecast, members, NOW, openApp, running, swimming, trip } from './test-app'

/**
 * Every text of the catalog is put between marks, so that whatever a page shows without them was
 * written into a component. Rendering all pages, steps, and dialogs then finds such texts.
 */
const mark = (value: unknown): unknown => {
  if (typeof value === 'string') return `⟦${value}⟧`
  if (typeof value === 'function') return (...args: unknown[]) => mark((value as (...all: unknown[]) => unknown)(...args))
  if (Array.isArray(value)) return value.map(mark)
  return Object.fromEntries(Object.entries(value as object).map(([key, item]) => [key, mark(item)]))
}
// Each test walks through many pages and dialogs, which takes longer while the other files run.
vi.setConfig({ testTimeout: 30_000 })

const original = { ...en }
beforeAll(() => { Object.assign(en, mark(original)) })
afterAll(() => { Object.assign(en, original) })

/** What a page may show that is nobody's text: what the family entered, names, and proper names. */
const data = [...members.map(member => member.name), ...members.map(member => member.name[0]), 'Schwimmen', 'Hallenbad', 'Handtuch',
  'Markt', 'Ausflug', berlin.name, 'Berlin', 'Deutschland', account.email, account.timeZone, 'calendarBuddy', ...languages.map(language => language.name)]
  .sort((a, b) => b.length - a.length)

const unmarked = (text: string) => {
  let rest = text
  for (let before = ''; before !== rest;) { before = rest; rest = rest.replace(/⟦[^⟦⟧]*⟧/g, ' ') }
  // A repeat rule shows its last date as it was entered.
  for (const known of data) rest = rest.replace(new RegExp(`(?<!\\p{L})${known.replace(/[.]/g, '\\.')}(?!\\p{L})`, 'gu'), ' ')
  return /\p{L}/u.test(rest) ? rest.trim() : null
}

const found = new Set<string>()
/** Looks at everything on the page now: texts and the attributes that are read or shown. */
function check() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts: string[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    // The brand is the product's name, split in two for its colors.
    if (!node.parentElement!.closest('.brand-name')) texts.push(node.textContent!)
  }
  for (const element of document.body.querySelectorAll('*'))
    for (const name of ['aria-label', 'title', 'placeholder', 'alt']) {
      const value = element.getAttribute(name)
      if (value !== null) texts.push(value)
    }
  for (const text of texts) {
    const rest = unmarked(text)
    if (rest) found.add(`${rest}  ⟵  ${text}`)
  }
}

beforeEach(() => {
  found.clear()
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date(NOW))
  fakeWeather()
})
afterEach(() => {
  cleanup(); resetSession(); resetWeatherCache(); resetViewport(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); localStorage.clear()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
/** The name as the marked catalog gives it. */
const m = (text: string) => new RegExp(text)
const button = (name: string, scope: Pick<typeof screen, 'getByRole'> = screen) => scope.getByRole('button', { name: m(`^⟦${name}⟧`) })
const click = async (name: string, scope?: Pick<typeof screen, 'getByRole'>) => { await user().click(button(name, scope)); check() }
const dialog = () => within(screen.getAllByRole('dialog').at(-1)!)
const panel = () => screen.getByRole('complementary', { name: m('Selected day') })
const appointment = async (title: string) => { await user().click(within(panel()).getByRole('button', { name: m(title) })); check() }
const conflict = () => new AxiosError('conflict', undefined, undefined, undefined, { status: 409 } as never)

it('writes no text of its own in the calendar, its views, and the steps of an appointment', async () => {
  openApp('/calendar?day=open')
  await screen.findByRole('grid')
  await screen.findByRole('button', { name: m('Markt') })
  check()
  // A new appointment, with everything the editor can show.
  await click(en.calendar.newAppointment.slice(1, -1))
  for (const name of ['Add end date', 'Add repeat', 'Add location', 'Add notes']) await click(name)
  const frequency = () => screen.getByRole('combobox', { name: m(`^⟦Repeat⟧`) })
  for (const value of ['DAILY', 'MONTHLY', 'YEARLY', 'WEEKLY']) { await user().selectOptions(frequency(), value); check() }
  for (const day of screen.getAllByRole('checkbox', { name: m('day⟧') })) if ((day as HTMLInputElement).checked) await user().click(day)
  const ends = () => screen.getByRole('combobox', { name: m('^⟦Ends⟧') })
  await user().selectOptions(ends(), 'until')
  await user().clear(screen.getByLabelText(m('^⟦Last date⟧')))
  await click('Save')
  await user().selectOptions(ends(), 'count')
  await user().clear(screen.getByRole('spinbutton', { name: m('Number of occurrences') }))
  await click('Save')
  await user().click(screen.getByRole('checkbox', { name: m('All day') })); check()
  await click('Cancel')
  // Details, the choices of a series, and deleting.
  await appointment('Schwimmen')
  await screen.findByText(m('Repeats every'))
  await click('Edit')
  await user().type(screen.getByRole('textbox', { name: m('^⟦Title⟧') }), ' Markt')
  await click('Save')
  await click('All occurrences')
  await user().click(screen.getByRole('button', { name: m('Cancel') })); check()
  const time = () => screen.getByLabelText(m('^⟦Start⟧'))
  await user().clear(time()); await user().type(time(), '15:00')
  await click('Save')
  await click('All occurrences')
  await click('Back to editing')
  vi.spyOn(calendarApi, 'update').mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(conflict())
  await click('Save'); await click('This occurrence')
  await click('Save'); await click('This occurrence')
  vi.spyOn(familyApi, 'list').mockRejectedValueOnce(new Error('offline'))
  await click('Reload appointment')
  await click('Back')
  await appointment('Schwimmen')
  await click('Delete')
  vi.spyOn(calendarApi, 'remove').mockRejectedValue(new Error('offline'))
  await click('Delete this occurrence')
  await click('Back')
  await appointment('Markt')
  await click('Delete')
  await click('Back')
  await click('Edit')
  // Leaving unsaved input.
  await user().type(screen.getByRole('textbox', { name: m('^⟦Title⟧') }), 'x')
  await click('Back')
  await click('Keep editing')
  await user().click(screen.getByRole('button', { name: m('^⟦Back⟧') })); await click('Discard changes')
  // The other views.
  await click('Week')
  await click('Agenda')
  expect([...found]).toEqual([])
})

it('writes no text of its own in the settings and their dialogs', async () => {
  openApp('/settings')
  await screen.findAllByText(m('default'))
  await screen.findByRole('button', { name: m('Edit Anna') })
  check()
  await click('Add member')
  await click('Save')
  await click('Close')
  vi.spyOn(familyApi, 'impact').mockResolvedValue({ deleteCount: 1, unlinkCount: 2 })
  vi.spyOn(familyApi, 'remove').mockRejectedValue(new Error('offline'))
  await click('Remove Anna')
  await click('Remove member')
  await click('Cancel')
  await click('Change color for general appointments')
  vi.spyOn(accountApi, 'setGeneralColor').mockRejectedValue(new Error('offline'))
  await click('Save')
  await click('Close')
  for (const state of ['past days', 'today', 'coming days', 'the selected day']) {
    await click(`Change color for ${state}`)
    await click('Close')
  }
  await click('Change weather place')
  await user().type(screen.getByRole('textbox', { name: m('Town or city') }), 'Berlin')
  await click('Search')
  vi.spyOn(accountApi, 'setWeatherPlace').mockRejectedValue(new Error('offline'))
  await user().click(await screen.findByRole('button', { name: /^Berlin/ })); check()
  await click('Close')
  for (const method of ['clearWeatherPlace', 'setLanguage', 'setDayPanelSeconds', 'resetDayColors'] as const)
    vi.spyOn(accountApi, method).mockRejectedValue(new Error('offline'))
  await click('Remove weather place')
  await user().selectOptions(screen.getByRole('combobox', { name: m('Language of the calendar') }), 'de'); check()
  await user().selectOptions(screen.getByRole('combobox', { name: m('Show time and weather after') }), '15'); check()
  await click('Messages')
  await click('Back to navigation')
  await click('Collapse sidebar')
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))))
  await click('Sign out')
  expect([...found]).toEqual([])
})

it('writes no text of its own where the settings or the family cannot be read', async () => {
  openApp('/settings', { offline: true })
  await screen.findByText(m('Place and time'))
  vi.mocked(familyApi.list).mockRejectedValue(new Error('offline'))
  await waitFor(() => expect(screen.getAllByRole('alert').length).toBeGreaterThan(3))
  check()
  cleanup()
  const { range } = openApp('/calendar')
  range.mockRejectedValue(new Error('offline'))
  await screen.findByRole('alert')
  check()
  cleanup()
  openApp('/calendar', { pending: true })
  check()
  cleanup()
  openApp('/nowhere')
  await screen.findByRole('heading', { name: m('Page not found') })
  check()
  expect([...found]).toEqual([])
})

it('writes no text of its own in smaller windows: the bar, the menu, the sheet, and the time and weather', async () => {
  setViewport(961)
  openApp('/calendar', { settings: { ...account, weatherPlace: null } })
  await screen.findByRole('grid')
  check()
  await click('Open menu'); await click('Messages', dialog()); await click('Back to navigation', dialog()); await click('Close menu', dialog())
  await user().click(screen.getByRole('button', { name: m('Whole family') })); check()
  await user().keyboard('{Escape}')
  await user().click(screen.getByRole('button', { name: m('show time and weather') })); check()
  await click('Choose a place'); await click('Close', dialog())
  cleanup(); resetSession(); resetWeatherCache()
  fakeWeather()
  openApp('/calendar', { events: [swimming, running, trip] })
  await screen.findByRole('grid')
  await waitFor(() => expect(screen.getByRole('button', { name: m(`${Math.round(forecast.current.temperature_2m)}°`) })).toBeInTheDocument())
  await user().click(screen.getByRole('button', { name: m('show time and weather') })); check()
  await user().keyboard('{Escape}')
  await user().click(document.querySelector<HTMLElement>('[data-day="2026-10-14"]')!)
  await screen.findByRole('dialog'); check()
  await appointment('Schwimmen')
  expect([...found]).toEqual([])
})

it('writes no text of its own while signing in', async () => {
  for (const answer of ['silent', 500, 400] as const) {
    fakeAuth(answer)
    render(<MemoryRouter><AppRoutes /></MemoryRouter>)
    await act(async () => { await vi.advanceTimersByTimeAsync(100) })
    check()
    cleanup(); resetSession()
  }
  expect([...found]).toEqual([])
})
