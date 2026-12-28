import type { Appointment, Member } from '../api/calendar'
import { fullDate } from './dates'

/** A day's accessible name, with the number of its appointments and who takes part. */
export function dayName(day: string, today: string, events: Appointment[], members: Member[], withMembers = false) {
  const count = events.length
  const people = withMembers ? members.filter(member => events.some(event => event.participantIds.includes(member.id))) : []
  return `${fullDate(day)}${day === today ? ' (today)' : ''}, ${count || 'no'} ${count === 1 ? 'appointment' : 'appointments'}${
    people.length ? ` for ${people.map(member => member.name).join(', ')}` : ''}`
}

export const dayState = (day: string, today: string, selected: string | null) =>
  `${day < today ? 'day-past' : day === today ? 'day-today' : 'day-coming'}${day === selected ? ' selected' : ''}`
