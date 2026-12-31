import type { Appointment, Member } from '../api/calendar'
import { isGeneral } from './appearance'
import { fullDate } from './dates'

/** The members who take part in at least one of the appointments, in the family's order. */
export const participants = (events: Appointment[], members: Member[]) =>
  members.filter(member => events.some(event => event.participantIds.includes(member.id)))

export const hasGeneral = (events: Appointment[]) => events.some(isGeneral)

/** A day's accessible name, with the number of its appointments and, if asked for, who takes part and whether some are general. */
export function dayName(day: string, today: string, events: Appointment[], members: Member[], withMembers = false) {
  const count = events.length
  const people = withMembers ? participants(events, members) : []
  return `${fullDate(day)}${day === today ? ' (today)' : ''}, ${count || 'no'} ${count === 1 ? 'appointment' : 'appointments'}${
    people.length ? ` for ${people.map(member => member.name).join(', ')}` : ''}${withMembers && hasGeneral(events) ? ', general' : ''}`
}

export const dayState = (day: string, today: string, selected: string | null) =>
  `${day < today ? 'day-past' : day === today ? 'day-today' : 'day-coming'}${day === selected ? ' selected' : ''}`
