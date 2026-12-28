import type { Appointment, Member } from '../api/calendar'
import { spanOf, timeLabel, toLocal, fullDate, dayMonth } from './dates'

/** Participants in the family's order, and the color the appointment takes. */
export function appearance(event: Appointment, members: Member[]) {
  const people = members.filter(member => event.participantIds.includes(member.id))
  // Primary is also a member color, so the whole family has its own neutral look.
  const everyone = members.length > 2 && people.length === members.length
  return { people, everyone, tone: everyone || !people.length ? 'whole-family' : `member-${people[0].color}` }
}

export function eventName(event: Appointment, day: string, members: Member[]) {
  const { people } = appearance(event, members)
  const [first, last] = spanOf(event)
  return `${fullDate(day)}, ${timeLabel(event)}, ${event.title}${last !== first ? `, until ${dayMonth(last)}` : ''}${
    people.length ? `, with ${people.map(member => member.name).join(' and ')}` : ''}${event.recurring ? ', repeats' : ''}`
}

export const eventKey = (event: Appointment) => `${event.appointmentId}-${event.occurrenceDate}`

/** Whether the appointment is over, given the account-zone `YYYY-MM-DDTHH:mm` of now. */
export function isOver(event: Appointment, now: string) {
  return event.allDay ? event.endDate! < now.slice(0, 10) : toLocal(event.endAt) <= now
}
