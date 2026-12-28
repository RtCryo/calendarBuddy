import { expect, it } from 'vitest'
import type { Appointment, AppointmentInput } from '../api/calendar'
import { fullDate, initials, relativeDay, setAccountZone, spanOf, stepMonth, toInstant, toLocal } from './dates'
import { applyToSeries } from './series'
import { validate } from './validation'
import { layoutCompactWeek, layoutDay, layoutWeek, monthWeeks } from './layout'

const input = (extra: Partial<AppointmentInput> = {}): AppointmentInput => ({ title: 'Swimming', location: null, notes: null, allDay: false,
  startAt: '2026-11-03T16:00', endAt: '2026-11-03T17:00', startDate: null, endDate: null, participantIds: [1], recurrence: null, version: 1, ...extra })

it('converts between account-zone local times and instants across daylight-saving changes', () => {
  expect(toInstant('2026-07-01T10:00')).toBe('2026-07-01T08:00:00.000Z')
  expect(toInstant('2026-11-03T10:00')).toBe('2026-11-03T09:00:00.000Z')
  expect(toLocal('2026-10-24T08:00:00Z')).toBe('2026-10-24T10:00')
  expect(toLocal('2026-10-26T09:00:00Z')).toBe('2026-10-26T10:00')
  expect(toLocal('2026-03-29T00:30:00Z')).toBe('2026-03-29T01:30')
  expect(toLocal(toInstant('2026-03-29T03:30'))).toBe('2026-03-29T03:30')
})

it('formats English dates independent of the browser locale', () => {
  expect(fullDate('2026-11-03')).toBe('Tuesday, 3 November 2026')
  expect(relativeDay('2026-10-14', '2026-10-14')).toBe('Today')
  expect(relativeDay('2026-10-08', '2026-10-14')).toBe('6 days ago')
  expect(relativeDay('2026-10-18', '2026-10-14')).toBe('In 4 days')
})

it('treats an appointment ending at midnight as ending on the previous day', () => {
  const event = { allDay: false, startAt: '2026-11-03T22:00:00+01:00', endAt: '2026-11-04T00:00:00+01:00' } as Appointment
  expect(spanOf(event)).toEqual(['2026-11-03', '2026-11-03'])
})

it('validates required fields, date order, duration, and repeat rules', () => {
  expect(validate(input())).toEqual({})
  expect(validate(input({ title: '  ', participantIds: [] }))).toEqual({ title: 'Enter a title.', participants: 'Choose at least one participant.' })
  expect(validate(input({ endAt: '2026-11-03T15:00' })).end).toMatch(/cannot be before/)
  expect(validate(input({ endAt: '2026-12-10T15:00' })).end).toMatch(/at most 31 days/)
  expect(validate(input({ allDay: true, startAt: null, endAt: null, startDate: '2026-11-03', endDate: '2026-11-02' })).end).toMatch(/cannot be before/)
  const rule = { frequency: 'WEEKLY' as const, interval: 1, weekdays: ['TUESDAY'], until: null, count: null }
  expect(validate(input({ recurrence: rule }))).toEqual({})
  expect(validate(input({ recurrence: { ...rule, interval: 0 } })).interval).toBeDefined()
  expect(validate(input({ recurrence: { ...rule, interval: 100 } })).interval).toBeDefined()
  expect(validate(input({ recurrence: { ...rule, weekdays: [] } })).weekdays).toBeDefined()
  expect(validate(input({ recurrence: { ...rule, until: '2026-11-02' } })).until).toBeDefined()
  expect(validate(input({ recurrence: { ...rule, count: 731 } })).count).toBeDefined()
  expect(validate(input({ recurrence: { ...rule, count: 730 } }))).toEqual({})
})

const series = { version: 4 } as Appointment
const seriesForm = input({ startAt: '2026-11-03T16:00', endAt: '2026-11-03T17:00', version: 4,
  recurrence: { frequency: 'WEEKLY', interval: 1, weekdays: ['TUESDAY'], until: null, count: null } })

it('applies only the changed fields of an occurrence to its series', () => {
  const original = input({ startAt: '2026-11-17T16:00', endAt: '2026-11-17T17:00', recurrence: seriesForm.recurrence })
  const renamed = applyToSeries(series, seriesForm, original, { ...original, title: 'Swim training' })
  expect(renamed).toMatchObject({ title: 'Swim training', startAt: '2026-11-03T16:00', endAt: '2026-11-03T17:00', version: 4 })

  const later = applyToSeries(series, seriesForm, original, { ...original, startAt: '2026-11-17T15:00' })
  expect(later).toMatchObject({ startAt: '2026-11-03T15:00', endAt: '2026-11-03T17:00' })

  const longer = applyToSeries(series, seriesForm, original, { ...original, endAt: '2026-11-17T18:30' })
  expect(longer).toMatchObject({ startAt: '2026-11-03T16:00', endAt: '2026-11-03T18:30' })
})

it('converts between timed and all-day when applying to the series', () => {
  const original = input({ startAt: '2026-11-17T16:00', endAt: '2026-11-17T17:00' })
  const allDay = applyToSeries(series, seriesForm, original,
    { ...original, allDay: true, startAt: null, endAt: null, startDate: '2026-11-17', endDate: '2026-11-18' })
  expect(allDay).toMatchObject({ allDay: true, startAt: null, startDate: '2026-11-03', endDate: '2026-11-04' })
})

it('lays out overlapping appointments side by side and keeps separate groups full width', () => {
  const event = (id: number, start: string, end: string) => ({ appointmentId: id, startAt: `2026-11-03T${start}:00+01:00`, endAt: `2026-11-03T${end}:00+01:00` }) as Appointment
  const placed = layoutDay('2026-11-03', [event(1, '09:00', '11:00'), event(2, '09:30', '10:30'), event(3, '10:15', '11:30'), event(4, '13:00', '14:00')])
  expect(placed.map(item => [item.event.appointmentId, item.column, item.columns])).toEqual([[1, 0, 3], [2, 1, 3], [3, 2, 3], [4, 0, 1]])
})

it('keeps zero-length appointments visible and leaves out items ending at the day start', () => {
  const event = (id: number, start: string, end: string) => ({ appointmentId: id, startAt: `${start}:00+01:00`, endAt: `${end}:00+01:00` }) as Appointment
  const placed = layoutDay('2026-11-03', [event(1, '2026-11-03T09:00', '2026-11-03T09:00'), event(2, '2026-11-02T22:00', '2026-11-03T00:00')])
  expect(placed.map(item => [item.event.appointmentId, item.start, item.end])).toEqual([[1, 540, 555]])
})

it('builds initials from whitespace-separated name parts', () => {
  expect(initials('Susan')).toBe('S')
  expect(initials('Jessica  Brown')).toBe('JB')
})

it('converts times in the time zone reported for the account', () => {
  try {
    setAccountZone('America/New_York')
    expect(toLocal('2026-11-03T15:00:00Z')).toBe('2026-11-03T10:00')
    expect(toInstant('2026-11-03T10:00')).toBe('2026-11-03T15:00:00.000Z')
  } finally { setAccountZone('Europe/Berlin') }
})

const allDay = (id: number, from: string, to: string) => ({ appointmentId: id, occurrenceDate: from, allDay: true, startDate: from, endDate: to,
  startAt: null, endAt: null, participantIds: [1] }) as unknown as Appointment
const at = (id: number, day: string, time = '10:00', endDay = day, endTime = '11:00') => ({ appointmentId: id, occurrenceDate: day, allDay: false,
  startAt: toInstant(`${day}T${time}`), endAt: toInstant(`${endDay}T${endTime}`), participantIds: [1] }) as Appointment
const placed = (layout: { items: { event: Appointment; from: number; to: number; row: number }[] }) =>
  layout.items.map(item => [item.event.appointmentId, item.from, item.to, item.row])

it('centers the week of the shown day between two weeks, also at the turn of a year and at time changes', () => {
  const span = (shown: string) => { const weeks = monthWeeks(shown); return [weeks.length, weeks[0][0], weeks[2][0], weeks[4][6]] }
  expect(span('2026-10-14')).toEqual([5, '2026-09-28', '2026-10-12', '2026-11-01'])
  expect(span('2027-01-01')).toEqual([5, '2026-12-14', '2026-12-28', '2027-01-17'])
  expect(span('2026-12-31')).toEqual([5, '2026-12-14', '2026-12-28', '2027-01-17'])
  for (const shown of ['2026-03-29', '2026-10-25']) {
    const days = monthWeeks(shown).flat()
    expect(new Set(days).size).toBe(35)
    expect(monthWeeks(shown)[2][6]).toBe(shown)
  }
})

it('names a month view after the Thursday of its week and moves by whole headings', () => {
  expect(stepMonth('2026-10-01', 1)).toBe('2026-11-08')
  expect(stepMonth('2026-11-01', 1)).toBe('2026-11-08')
  expect(stepMonth('2026-11-03', -1)).toBe('2026-10-03')
  expect(stepMonth('2026-01-31', 1)).toBe('2026-02-28')
})

it('lays bars across the days of a week first and cuts them at its edges', () => {
  const week = monthWeeks('2026-10-14')[2]
  const layout = layoutWeek(week, [at(3, '2026-10-12', '08:00'), allDay(1, '2026-10-10', '2026-10-14'), allDay(2, '2026-10-13', '2026-10-20')], 3)
  expect(placed(layout)).toEqual([[2, 1, 6, 0], [1, 0, 2, 1], [3, 0, 0, 0]])
  expect(layout.hidden).toEqual([0, 0, 0, 0, 0, 0, 0])
})

it('gives the last row to "+N more" and hides a bar on all of its days', () => {
  const week = monthWeeks('2026-10-14')[2]
  const events = [allDay(1, '2026-10-12', '2026-10-13'), at(2, '2026-10-12', '08:00'), at(3, '2026-10-12', '09:00'), at(4, '2026-10-12', '10:00')]
  const one = layoutWeek(week, events, 1)
  expect(placed(one)).toEqual([])
  expect(one.hidden.slice(0, 3)).toEqual([4, 1, 0])
  const three = layoutWeek(week, events, 3)
  expect(placed(three)).toEqual([[1, 0, 1, 0], [2, 0, 0, 1]])
  expect(three.hidden.slice(0, 2)).toEqual([2, 0])
  const six = layoutWeek(week, events, 6)
  expect(placed(six)).toHaveLength(4)
  expect(six.hidden.every(count => count === 0)).toBe(true)

  // A second bar that does not fit on one day disappears on its other day too.
  const bars = layoutWeek(week, [allDay(1, '2026-10-12', '2026-10-13'), allDay(2, '2026-10-12', '2026-10-13'), at(3, '2026-10-12')], 2)
  expect(placed(bars)).toEqual([[1, 0, 1, 0]])
  expect(bars.hidden.slice(0, 2)).toEqual([2, 1])
})

it('treats a timed appointment past midnight as a bar over both days', () => {
  const layout = layoutWeek(monthWeeks('2026-10-14')[2], [at(1, '2026-10-13', '22:00', '2026-10-14', '01:00')], 3)
  expect(placed(layout)).toEqual([[1, 1, 2, 0]])
  expect(layout.items[0]).toMatchObject({ bar: true })
})

it('shows a bar in a compact week only when none of its days has another appointment', () => {
  const week = monthWeeks('2026-10-14')[0]
  const bar = allDay(1, '2026-09-29', '2026-10-01')
  const alone = layoutCompactWeek(week, [bar])
  expect(placed(alone)).toEqual([[1, 1, 3, 0]])
  const busy = layoutCompactWeek(week, [bar, at(2, '2026-09-30')])
  expect(placed(busy)).toEqual([[1, 1, 1, 0], [1, 3, 3, 0]])
  expect(busy.summaries[2]).toHaveLength(2)
})
