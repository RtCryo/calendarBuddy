import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Account, type Appointment } from '../api/calendar'
import { AppRoutes } from '../App'
import { signIn } from '../test-utils'
import { announceDataChanged } from '../voice/changes'

/** The whole app for the tests of the languages: Wednesday, 14 October 2026, 13:10 in Berlin. */
export const NOW = '2026-10-14T11:10:00Z'
export const members = [{ id: 1, name: 'Anna', color: 'coral' }, { id: 2, name: 'Ben', color: 'teal' }, { id: 3, name: 'Leo', color: 'amber' }]
export const berlin = { name: 'Berlin, Germany', latitude: 52.52, longitude: 13.41 }

const appointment = (id: number, title: string, extra: Partial<Appointment>): Appointment => ({
  appointmentId: id, occurrenceDate: '2026-10-14', seriesId: null, recurring: false, title, location: null, notes: null,
  allDay: false, startAt: null, endAt: null, startDate: null, endDate: null, participantIds: [1], recurrence: null, version: 1, ...extra,
})
const at = (start: string, end: string) => ({ startAt: `2026-10-14T${start}:00+02:00`, endAt: `2026-10-14T${end}:00+02:00` })
export const swimming = appointment(1, 'Schwimmen', {
  ...at('14:00', '15:00'), location: 'Hallenbad', notes: 'Handtuch', seriesId: 1, recurring: true, participantIds: [1, 2],
  recurrence: { frequency: 'WEEKLY', interval: 2, weekdays: ['WEDNESDAY'], until: '2026-12-16', count: null },
})
export const running = appointment(2, 'Markt', { ...at('13:00', '13:30'), participantIds: [] })
export const trip = appointment(3, 'Ausflug', { allDay: true, startDate: '2026-10-14', endDate: '2026-10-16', participantIds: [1, 2, 3] })

export const account: Account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: berlin }

export function openApp(path: string, { settings = account, events = [swimming, running, trip], pending = false, offline = false } = {}) {
  signIn('token', 'family@example.com', 24 * 60 * 60)
  const get = vi.spyOn(accountApi, 'get').mockResolvedValue(settings)
  // The settings never arrive, or cannot be read.
  if (pending) get.mockImplementation(() => new Promise(() => undefined))
  if (offline) get.mockRejectedValue(new Error('offline'))
  const family = vi.spyOn(familyApi, 'list').mockResolvedValue(members)
  const range = vi.spyOn(calendarApi, 'range').mockResolvedValue(events)
  vi.spyOn(calendarApi, 'get').mockImplementation(async id => events.find(event => event.appointmentId === id)!)
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
  return { get, family, range }
}

/** The account's settings change on another device and arrive with the next refresh. */
export const change = (get: ReturnType<typeof openApp>['get'], settings: Account) => {
  get.mockResolvedValue(settings)
  return act(async () => announceDataChanged())
}

const answer = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) } as Response)
export const forecast = {
  current: { temperature_2m: 14.2, weather_code: 2 },
  hourly: { time: ['2026-10-14T14:00', '2026-10-14T16:00'], temperature_2m: [14, 15], weather_code: [61, 0] },
  daily: { time: ['2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17'], weather_code: [2, 61, 3, 0], temperature_2m_max: [15, 12, 13, 16], temperature_2m_min: [9, 8, 7, 6] },
}
export const found = { results: [{ id: 1, name: 'Berlin', latitude: 52.52437, longitude: 13.41053, admin1: 'Berlin', country: 'Deutschland' }] }

export function fakeWeather() {
  const request = vi.fn((url: string) => Promise.resolve(answer(url.includes('geocoding') ? found : forecast)))
  vi.stubGlobal('fetch', request)
  return request
}
