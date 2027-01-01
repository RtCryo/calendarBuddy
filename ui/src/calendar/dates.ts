import type { Appointment, AppointmentInput } from '../api/calendar'
import type { DateParts, Texts } from '../i18n/en'

/** Fallback until the account settings are loaded; the API stores the zone per account. */
export const DEFAULT_ZONE = 'Europe/Berlin'
let accountZone = DEFAULT_ZONE
const zoneFormat = (zone: string) => new Intl.DateTimeFormat('en-CA', { timeZone: zone, hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
let zoneParts = zoneFormat(accountZone)

/** Uses the account's time zone, as reported by the API, for every local date and time conversion. */
export function setAccountZone(zone: string) {
  try { zoneParts = zoneFormat(zone); accountZone = zone }
  catch { zoneParts = zoneFormat(DEFAULT_ZONE); accountZone = DEFAULT_ZONE }
}
export const getAccountZone = () => accountZone
export const weekdayNames = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as const

export const iso = (date: Date) => date.toISOString().slice(0, 10)
export const parse = (text: string) => new Date(`${text}T12:00:00Z`)
export const add = (text: string, days: number) => { const date = parse(text); date.setUTCDate(date.getUTCDate() + days); return iso(date) }
export const monday = (text: string) => add(text, -((parse(text).getUTCDay() + 6) % 7))
export const weekdayOf = (text: string) => weekdayNames[(parse(text).getUTCDay() + 6) % 7]
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: accountZone, year: 'numeric', month: '2-digit', day: '2-digit' })
/** What the catalogs put a date together from, so that no name depends on the browser. */
export const dateParts = (text: string): DateParts => {
  const date = parse(text)
  return { weekday: (date.getUTCDay() + 6) % 7, day: date.getUTCDate(), month: date.getUTCMonth(), year: date.getUTCFullYear() }
}
/** A long date such as "Tuesday, 3 November 2026". */
export const fullDate = (text: string, t: Texts) => t.dates.full(dateParts(text))
export const weekdayShort = (text: string, t: Texts) => t.dates.weekdaysShort[dateParts(text).weekday]
export const monthShort = (text: string, t: Texts) => t.dates.monthsShort[dateParts(text).month]

function offsetAt(ms: number) {
  const parts = Object.fromEntries(zoneParts.formatToParts(new Date(ms)).map(part => [part.type, part.value]))
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second)
  return local - Math.floor(ms / 1000) * 1000
}

/** Formats an instant as `YYYY-MM-DDTHH:mm` in the account time zone. */
export function toLocal(value: string | null) {
  if (!value) return ''
  const ms = Date.parse(value)
  return new Date(ms + offsetAt(ms)).toISOString().slice(0, 16)
}

/** Converts an account-zone `YYYY-MM-DDTHH:mm` value into an ISO instant. */
export function toInstant(local: string) {
  const guess = Date.parse(`${local}:00Z`)
  let ms = guess - offsetAt(guess)
  ms = guess - offsetAt(ms)
  return new Date(ms).toISOString()
}

export const isInstant = (value: string | null) => !!value && (value.endsWith('Z') || /[+-]\d\d:\d\d$/.test(value))

export function timeLabel(event: Appointment, t: Texts) {
  return event.allDay ? t.common.allDay : toLocal(event.startAt).slice(11)
}

export function dateRangeLabel(event: Appointment, t: Texts) {
  if (event.allDay) {
    const from = fullDate(event.startDate!, t)
    return event.endDate === event.startDate ? t.dates.allDayOn(from)
      : t.dates.allDayFromTo(from, fullDate(event.endDate!, t))
  }
  const start = toLocal(event.startAt)
  const end = toLocal(event.endAt)
  const day = fullDate(start.slice(0, 10), t)
  return start.slice(0, 10) === end.slice(0, 10) ? `${day}, ${start.slice(11)}–${end.slice(11)}`
    : t.dates.timesFromTo(day, start.slice(11), t.dates.withoutYear(dateParts(end.slice(0, 10))), end.slice(11))
}

export const emptyInput = (date: string, hour = 9): AppointmentInput => ({
  title: '', location: '', notes: '', allDay: false,
  startAt: `${date}T${String(hour).padStart(2, '0')}:00`,
  endAt: hour === 23 ? `${add(date, 1)}T00:00` : `${date}T${String(hour + 1).padStart(2, '0')}:00`,
  startDate: null, endDate: null, participantIds: [], recurrence: null, version: 0,
})

/** Form model: local date-time strings for timed items, dates for all-day items. */
export const toInput = (event: Appointment): AppointmentInput => ({
  title: event.title, location: event.location, notes: event.notes, allDay: event.allDay,
  startAt: event.allDay ? null : toLocal(event.startAt), endAt: event.allDay ? null : toLocal(event.endAt),
  startDate: event.startDate, endDate: event.endDate, participantIds: event.participantIds,
  recurrence: event.recurrence, version: event.version,
})

/** Wire model: converts form-local values to instants. */
export const toPayload = (draft: AppointmentInput): AppointmentInput => ({
  ...draft,
  startAt: draft.allDay ? null : toInstant(draft.startAt!),
  endAt: draft.allDay ? null : toInstant(draft.endAt!),
  startDate: draft.allDay ? draft.startDate : null,
  endDate: draft.allDay ? draft.endDate : null,
  recurrence: draft.recurrence && { ...draft.recurrence,
    weekdays: draft.recurrence.frequency === 'WEEKLY' ? draft.recurrence.weekdays : [] },
})

export function scheduleChanged(before: AppointmentInput, after: AppointmentInput) {
  return before.allDay !== after.allDay || before.startAt !== after.startAt || before.endAt !== after.endAt
    || before.startDate !== after.startDate || before.endDate !== after.endDate
    || JSON.stringify(before.recurrence) !== JSON.stringify(after.recurrence)
}

/** Local days (account zone) an occurrence touches, as inclusive date strings. */
export function spanOf(event: Appointment): [string, string] {
  if (event.allDay) return [event.startDate!, event.endDate!]
  const start = toLocal(event.startAt)
  const end = toLocal(event.endAt)
  const lastDay = end.slice(11) === '00:00' && end > start ? add(end.slice(0, 10), -1) : end.slice(0, 10)
  return [start.slice(0, 10), lastDay]
}

export const initials = (name: string) => name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()

export const diffDays = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / 86400000)

/** "Wed, 14 October" */
export const shortDate = (text: string, t: Texts) => t.dates.short(dateParts(text))

/** "14 October" */
export const dayMonth = (text: string, t: Texts) => t.dates.dayMonth(dateParts(text))

export function relativeDay(day: string, today: string, t: Texts) {
  const distance = diffDays(today, day)
  if (distance === 0) return t.common.today
  if (distance === 1) return t.dates.tomorrow
  if (distance === -1) return t.dates.yesterday
  return distance > 0 ? t.dates.inDays(distance) : t.dates.daysAgo(-distance)
}

export const addMonths = (text: string, months: number) => {
  const date = parse(`${text.slice(0, 7)}-01`)
  date.setUTCMonth(date.getUTCMonth() + months)
  const month = iso(date).slice(0, 7)
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  return `${month}-${String(Math.min(Number(text.slice(8)), last)).padStart(2, '0')}`
}

export const addMinutes = (local: string, minutes: number) => new Date(Date.parse(`${local}:00Z`) + minutes * 60000).toISOString().slice(0, 16)
export const minutesBetween = (from: string, to: string) => (Date.parse(`${to}:00Z`) - Date.parse(`${from}:00Z`)) / 60000
