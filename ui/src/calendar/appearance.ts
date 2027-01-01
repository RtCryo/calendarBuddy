import type { CSSProperties } from 'react'
import { GRAPHITE, type Appointment, type Member } from '../api/calendar'
import type { Texts } from '../i18n/en'
import { spanOf, timeLabel, toLocal, fullDate, dayMonth } from './dates'
import { solids } from './dayColors'

/** An appointment without participants belongs to the family as a whole. */
export const isGeneral = (event: Pick<Appointment, 'participantIds'>) => event.participantIds.length === 0

const peopleOf = (event: Appointment, members: Member[]) => members.filter(member => event.participantIds.includes(member.id))

/**
 * Participants in the family's order, and their distinct colors in the same order. A general
 * appointment has the family's color for these, and one whose participants are unknown is graphite.
 */
export function appearance(event: Appointment, members: Member[], generalColor: string) {
  const people = peopleOf(event, members)
  const general = isGeneral(event)
  const everyone = members.length > 2 && people.length === members.length
  const colors = [...new Set(people.map(member => solids[member.color]))]
  return { people, everyone, general, colors: colors.length ? colors : [(general && solids[generalColor]) || solids[GRAPHITE]] }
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

export function eventName(event: Appointment, day: string, members: Member[], t: Texts) {
  const people = peopleOf(event, members)
  const [first, last] = spanOf(event)
  return [fullDate(day, t), timeLabel(event, t), event.title, last !== first && t.event.until(dayMonth(last, t)),
    people.length ? t.event.with(people.map(member => member.name)) : isGeneral(event) && t.event.general, event.recurring && t.event.repeats]
    .filter(part => part !== false).join(', ')
}

export const eventKey = (event: Appointment) => `${event.appointmentId}-${event.occurrenceDate}`

/** Whether the appointment is over, given the account-zone `YYYY-MM-DDTHH:mm` of now. */
export function isOver(event: Appointment, now: string) {
  return event.allDay ? event.endDate! < now.slice(0, 10) : toLocal(event.endAt) <= now
}
