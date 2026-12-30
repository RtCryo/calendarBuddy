import type { CSSProperties } from 'react'
import type { Appointment, Member } from '../api/calendar'
import { spanOf, timeLabel, toLocal, fullDate, dayMonth } from './dates'
import { solids } from './dayColors'

/** The fill of an appointment without a known participant: neither a member color nor the action color. */
const NEUTRAL = 'var(--color-text-strong)'

/** Participants in the family's order, and their distinct colors in the same order. */
export function appearance(event: Appointment, members: Member[]) {
  const people = members.filter(member => event.participantIds.includes(member.id))
  const everyone = members.length > 2 && people.length === members.length
  const colors = [...new Set(people.map(member => solids[member.color]))]
  return { people, everyone, colors: colors.length ? colors : [NEUTRAL] }
}

/** Equal parts with hard edges, one per color, with a white line of the given width between them. */
function parts(angle: number, colors: string[], line: number) {
  const edge = (index: number, offset: number) => {
    const share = `${Number((index / colors.length * 100).toFixed(3))}%`
    return offset ? `calc(${share} ${offset < 0 ? '-' : '+'} ${Math.abs(offset)}px)` : share
  }
  const stops = colors.flatMap((color, index) => {
    const last = index === colors.length - 1
    const part = `${color} ${index ? edge(index, line / 2) : '0%'} ${last ? '100%' : edge(index + 1, -line / 2)}`
    return last || !line ? [part] : [part, `white ${edge(index + 1, -line / 2)} ${edge(index + 1, line / 2)}`]
  })
  return `linear-gradient(${angle}deg, ${stops.join(', ')})`
}

/** The custom properties from which the stylesheet's `.appointment` draws its fill and, once over, its outline. */
export const memberFill = (colors: string[]) =>
  ({ '--fill': parts(115, colors, 1), '--outline': parts(90, colors, 0) }) as CSSProperties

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
