import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi } from '../api/calendar'
import { AppRoutes } from '../App'
import { resetSession } from '../auth/session'
import { fakeAuth, resetViewport, setViewport } from '../test-utils'
import { resetWeatherCache } from '../weather/openMeteo'
import { de } from './de'
import { en } from './en'
import { getLanguage, restoreLanguage, setLanguage } from './language'
import { account, change, fakeWeather, NOW, openApp, swimming, trip } from './test-app'

const german = { ...account, language: 'de' }
let weather: ReturnType<typeof fakeWeather>

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date(NOW))
  weather = fakeWeather()
})
afterEach(() => {
  cleanup(); resetSession(); resetWeatherCache(); resetViewport(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers()
  setLanguage('en'); localStorage.clear()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const dayButton = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"]`)!
const panel = () => screen.getByRole('complementary', { name: 'Ausgewählter Tag' })

it('shows no English text while a remembered German page loads', () => {
  localStorage.setItem('calendarbuddy.language', 'de')
  restoreLanguage()
  openApp('/calendar', { pending: true })
  expect(screen.getByRole('status')).toHaveTextContent('Dein Bereich wird geladen…')
  expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toHaveTextContent('KalenderEinstellungenHinweise')
})

it('shows the messages of signing in in the remembered language', () => {
  localStorage.setItem('calendarbuddy.language', 'de')
  restoreLanguage()
  fakeAuth('silent')
  render(<MemoryRouter><AppRoutes /></MemoryRouter>)
  expect(screen.getByRole('status')).toHaveTextContent('Du wirst angemeldet…')
})

it('lets the account win over the remembered language and remembers it', async () => {
  localStorage.setItem('calendarbuddy.language', 'de')
  restoreLanguage()
  openApp('/calendar')
  expect(await screen.findByRole('grid', { name: 'Month calendar' })).toBeInTheDocument()
  expect(getLanguage()).toBe('en')
  expect(localStorage.getItem('calendarbuddy.language')).toBe('en')
})

it('keeps the remembered language when the account cannot be loaded', async () => {
  localStorage.setItem('calendarbuddy.language', 'de')
  restoreLanguage()
  openApp('/settings', { offline: true })
  expect(await screen.findByRole('heading', { name: 'Einstellungen' })).toBeInTheDocument()
  await waitFor(() => expect(screen.getByText('Die Sprache konnte nicht geladen werden.')).toBeInTheDocument())
  expect(getLanguage()).toBe('de')
})

it('shows the calendar in German: days, appointments, the day, and the bar of the month', async () => {
  openApp('/calendar?day=open', { settings: german })
  await screen.findByRole('grid', { name: 'Monatskalender' })
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Oktober 2026')
  expect(screen.getAllByRole('columnheader').map(cell => cell.firstElementChild!.textContent)).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'])
  expect(dayButton('2026-10-14')).toHaveAccessibleName('Mittwoch, 14. Oktober 2026 (heute), 3 Termine')
  expect(dayButton('2026-10-15')).toHaveAccessibleName('Donnerstag, 15. Oktober 2026, 1 Termin')
  expect(dayButton('2026-10-17')).toHaveAccessibleName('Samstag, 17. Oktober 2026, keine Termine')
  expect(panel()).toHaveTextContent('Mi, 14. Oktober')
  expect(panel()).toHaveTextContent('Heute, 3 Termine')
  expect(within(panel()).getByRole('button', { name: /Markt/ }))
    .toHaveAccessibleName('Mittwoch, 14. Oktober 2026, 13:00, Markt, allgemein, endet in 20 Minuten')
  expect(within(panel()).getByRole('button', { name: /Schwimmen/ }))
    .toHaveAccessibleName('Mittwoch, 14. Oktober 2026, 14:00, Schwimmen, mit Anna und Ben, wiederholt sich, Ort: Hallenbad, beginnt in 50 Minuten')
  expect(within(panel()).getByRole('button', { name: /Ausflug/ })).toHaveTextContent('Ganztägig, bis 16. Oktober')
  expect(within(panel()).getByRole('button', { name: /Ausflug/ })).toHaveTextContent('Ganze Familie')
  expect(panel()).toHaveTextContent('Jetzt 13:10')
})

it('says every validation message in the chosen language', async () => {
  const { get } = openApp('/calendar?day=open', { settings: german, events: [] })
  await screen.findByRole('grid', { name: 'Monatskalender' })
  await user().click(button('Neuer Termin'))
  await user().click(button('Wiederholung hinzufügen'))
  await user().selectOptions(screen.getByRole('combobox', { name: 'Wiederholung' }), 'WEEKLY')
  await user().click(screen.getByRole('checkbox', { name: 'Mittwoch' }))
  await user().clear(screen.getByRole('spinbutton', { name: /Abstand in Wochen/ }))
  await user().selectOptions(screen.getByRole('combobox', { name: 'Endet' }), 'count')
  await user().clear(screen.getByRole('spinbutton', { name: 'Anzahl der Termine' }))
  await user().click(button('Speichern'))
  for (const text of ['Gib einen Titel ein.', 'Gib einen Abstand von 1 bis 99 ein.', 'Wähle mindestens einen Wochentag.', 'Gib 1 bis 730 Termine ein.'])
    expect(screen.getByText(text)).toBeInTheDocument()
  await user().type(screen.getByRole('textbox', { name: /^Titel/ }), ' ')

  await change(get, account)
  for (const text of ['Enter a title.', 'Repeat every 1 to 99 times.', 'Choose at least one weekday.', 'Enter 1 to 730 occurrences.'])
    expect(screen.getByText(text)).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: /^Title/ })).toHaveValue(' ')
  expect(screen.getByRole('combobox', { name: 'Repeat' })).toHaveValue('WEEKLY')
})

it('says the repeat rule of an appointment in both languages', async () => {
  const { get } = openApp('/calendar?day=open', { settings: german, events: [swimming, trip] })
  await screen.findByRole('grid', { name: 'Monatskalender' })
  await user().click(within(panel()).getByRole('button', { name: /Schwimmen/ }))
  expect(await screen.findByText('Wiederholt sich alle 2 Wochen, bis 16. Dezember 2026')).toBeInTheDocument()
  await change(get, account)
  expect(screen.getByText('Repeats every 2 weeks, until 2026-12-16')).toBeInTheDocument()
})

it.each([
  ['DAILY', 1, null, 'Wiederholt sich jeden Tag', 'Repeats every day'],
  ['WEEKLY', 3, 5, 'Wiederholt sich alle 3 Wochen, 5-mal', 'Repeats every 3 weeks, 5 times'],
  ['MONTHLY', 1, 1, 'Wiederholt sich jeden Monat, 1-mal', 'Repeats every month, 1 time'],
  ['YEARLY', 2, null, 'Wiederholt sich alle 2 Jahre', 'Repeats every 2 years'],
] as const)('puts the rule %s every %i into words', (frequency, interval, count, inGerman, inEnglish) => {
  expect(de.appointment.rule(frequency, interval, null, count)).toBe(inGerman)
  expect(en.appointment.rule(frequency, interval, null, count)).toBe(inEnglish)
})

it('names colors, weather conditions, and temperatures in German and keeps the stored place', async () => {
  openApp('/calendar', { settings: german })
  await screen.findByText('Berlin, Germany')
  const card = screen.getByRole('complementary', { name: 'Ausgewählter Tag' })
  await waitFor(() => expect(card).toHaveTextContent('Teils bewölkt'))
  expect(card).toHaveTextContent('Heute 9° bis 15°')
  expect(card).toHaveTextContent('Mittwoch, 14. Oktober')
  expect(within(card).getByRole('list', { name: 'Nächste drei Tage' })).toHaveTextContent('DoDonnerstagRegenmindestens 8°höchstens 12°')
  await user().click(screen.getByRole('link', { name: 'Einstellungen' }))
  expect(await screen.findByText('Rahmen in Indigo, Standard')).toBeInTheDocument()
  expect(screen.getByText('Ohne Teilnehmer, Graphit')).toBeInTheDocument()
  expect(screen.getByText('Berlin, Germany')).toBeInTheDocument()
  await user().click(button('Farbe für kommende Tage ändern'))
  expect(screen.getByRole('radio', { name: /^Grau\s*Verwendet für vergangene Tage$/ })).toBeDisabled()
  expect(screen.getByRole('radio', { name: 'Petrol' })).toBeEnabled()
})

it.each([['de', 'Suchen', 'Ort oder Stadt', 'Wetterort ändern'], ['en', 'Search', 'Town or city', 'Change weather place']])(
  'searches places in the language %s and stores the name shown', async (language, search, field, edit) => {
    const store = vi.spyOn(accountApi, 'setWeatherPlace').mockResolvedValue({ ...account, language })
    openApp('/settings', { settings: { ...account, language } })
    await user().click(await screen.findByRole('button', { name: edit }))
    await user().type(screen.getByRole('textbox', { name: field }), 'Berlin')
    await user().click(button(search))
    await user().click(await screen.findByRole('button', { name: /^Berlin/ }))
    const sent = new URL(weather.mock.calls.map(([url]) => url).find(url => url.includes('geocoding'))!)
    expect(sent.searchParams.get('language')).toBe(language)
    expect(store).toHaveBeenCalledWith({ name: 'Berlin, Deutschland', latitude: 52.52437, longitude: 13.41053 })
  })

it('says one and several in the messages about members', () => {
  expect(de.settings.family.impact(1, 2)).toBe('1 Termin wird gelöscht, und bei 2 gemeinsamen Terminen wird die Person entfernt.')
  expect(en.settings.family.impact(1, 1)).toBe('1 appointment will be deleted and 1 shared appointment will be unlinked.')
  expect(en.calendar.moreOn(1, 'x')).toBe('1 more appointment on x')
})

it('keeps the voice control marked as English', async () => {
  setViewport(1440)
  openApp('/calendar', { settings: german })
  await screen.findByRole('grid', { name: 'Monatskalender' })
  expect(document.documentElement.lang).toBe('de')
  expect(document.querySelector('.workspace > div[lang="en"]')).not.toBeNull()
})
