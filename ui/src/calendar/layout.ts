import type { Appointment } from '../api/calendar'
import { add, diffDays, monday, spanOf, toLocal } from './dates'

export const HOUR_HEIGHT = 62
/** Minutes a zero-length appointment occupies in the grid so it stays visible and clickable. */
const MIN_MINUTES = 15

export const eventsOn = (events: Appointment[], day: string) => events.filter(event => {
  const [first, last] = spanOf(event)
  return first <= day && last >= day
})

type Placed = { event: Appointment; start: number; end: number; column: number; columns: number }

/** Lays out one day's timed appointments so overlapping ones share the column width. */
export function layoutDay(day: string, events: Appointment[]): Placed[] {
  const minutes = (value: string | null) => {
    const local = toLocal(value)
    if (local.slice(0, 10) < day) return 0
    if (local.slice(0, 10) > day) return 1440
    return Number(local.slice(11, 13)) * 60 + Number(local.slice(14, 16))
  }
  const sorted: Placed[] = events.map(event => {
    const start = minutes(event.startAt)
    const end = minutes(event.endAt)
    // A zero-length item on this day keeps a minimal slot; an item ending at this day's midnight is not on it.
    const shown = end === start && start < 1440 && toLocal(event.startAt).slice(0, 10) === day
      ? Math.min(start + MIN_MINUTES, 1440) : end
    return { event, start, end: shown, column: 0, columns: 1 }
  }).filter(item => item.end > item.start).sort((a, b) => a.start - b.start || a.end - b.end)
  const result: Placed[] = []
  let group: Placed[] = []
  let groupEnd = 0
  const flush = () => {
    const ends: number[] = []
    for (const item of group) {
      let column = ends.findIndex(end => end <= item.start)
      if (column < 0) column = ends.length
      ends[column] = item.end
      item.column = column
    }
    for (const item of group) item.columns = ends.length
    result.push(...group)
    group = []
  }
  for (const item of sorted) {
    if (group.length && item.start >= groupEnd) flush()
    group.push(item)
    groupEnd = Math.max(groupEnd, item.end)
  }
  if (group.length) flush()
  return result
}

/** The five weeks of the month view: two before and two after the week of the shown day. */
export const monthWeeks = (shown: string) => Array.from({ length: 5 }, (_, week) =>
  Array.from({ length: 7 }, (_, index) => add(monday(shown), (week - 2) * 7 + index)))

export type Lane = { event: Appointment; from: number; to: number; row: number; bar: boolean }
export type WeekLayout = { items: Lane[]; hidden: number[] }

const isBar = (event: Appointment) => {
  const [first, last] = spanOf(event)
  return event.allDay || first !== last
}

/** An occurrence's columns (0 to 6) within a week, or null when it does not touch the week. */
function columns(event: Appointment, week: string[]) {
  const [first, last] = spanOf(event)
  if (last < week[0] || first > week[6]) return null
  return { from: Math.max(0, diffDays(week[0], first)), to: Math.min(6, diffDays(week[0], last)) }
}

const startOf = (event: Appointment) => event.allDay ? event.startDate! : toLocal(event.startAt)

/**
 * Places one week's appointments in the given number of rows: bars first, longest first, then timed
 * appointments by start. A day with more shows its last row as "+N more". A bar hidden on one of its
 * days is hidden on all of them, so it is never broken.
 */
export function layoutWeek(week: string[], events: Appointment[], rows: number): WeekLayout {
  const items = events.flatMap(event => {
    const span = columns(event, week)
    return span ? [{ event, ...span, row: 0, bar: isBar(event) }] : []
  }).sort((a, b) => Number(b.bar) - Number(a.bar) || (a.bar ? (b.to - b.from) - (a.to - a.from) : 0)
    || a.from - b.from || startOf(a.event).localeCompare(startOf(b.event)))
  const taken: boolean[][] = week.map(() => [])
  for (const item of items) {
    const span = taken.slice(item.from, item.to + 1)
    while (span.some(day => day[item.row])) item.row++
    span.forEach(day => { day[item.row] = true })
  }
  const hidden = new Set<Lane>()
  const on = (day: number) => items.filter(item => item.from <= day && item.to >= day)
  for (let changed = true; changed;) {
    changed = false
    for (let day = 0; day < 7; day++) {
      const list = on(day)
      const limit = list.some(item => hidden.has(item) || item.row >= rows) ? rows - 1 : rows
      for (const item of list) if (item.row >= limit && !hidden.has(item)) { hidden.add(item); changed = true }
    }
  }
  return { items: items.filter(item => !hidden.has(item)), hidden: week.map((_, day) => on(day).filter(item => hidden.has(item)).length) }
}

/**
 * A compact week has one row. A day with several appointments shows only their number; one over
 * several days is a bar only when none of its days has another one, else an entry on each lone day.
 */
export function layoutCompactWeek(week: string[], events: Appointment[]) {
  const days = week.map(day => eventsOn(events, day))
  const items: Lane[] = []
  days.forEach((list, day) => {
    if (list.length !== 1) return
    const event = list[0]
    const span = columns(event, week)!
    const whole = isBar(event) && days.slice(span.from, span.to + 1).every(other => other.length === 1)
    if (!whole) items.push({ event, from: day, to: day, row: 0, bar: false })
    else if (day === span.from) items.push({ event, ...span, row: 0, bar: true })
  })
  return { items, summaries: days.map(list => list.length > 1 ? list : null) }
}
