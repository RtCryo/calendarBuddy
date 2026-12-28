import type { Appointment, Member } from '../api/calendar'
import { appearance, eventKey, eventName, isOver } from './appearance'
import { dayMonth, minutesBetween, spanOf, toLocal } from './dates'
import { Markers } from './MemberMarkers'

const soonLabel = (minutes: number) => {
  if (minutes < 60) return `starts in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  const hours = Math.round(minutes / 60)
  return `starts in ${hours} ${hours === 1 ? 'hour' : 'hours'}`
}

/** One appointment of a day in the day panel and the agenda. */
export function EventRow({ event, day, today, now, members, next, line, onOpen }: {
  event: Appointment; day: string; today: string; now: string; members: Member[]; next?: boolean; line?: boolean; onOpen: (event: Appointment) => void
}) {
  const { people, everyone, tone } = appearance(event, members)
  const [first, last] = spanOf(event)
  const soon = next ? soonLabel(minutesBetween(now, toLocal(event.startAt))) : ''
  const until = last === first ? '' : `until ${last === today ? 'today' : dayMonth(last)}`
  const details = [event.location, event.allDay ? '' : until, soon].filter(Boolean).join(', ')
  const names = people.map(member => member.name).join(', ')
  return <button type="button" data-event={eventKey(event)} onClick={() => onOpen(event)}
    className={`event-row ${tone}${event.allDay ? ' all-day' : ''}${isOver(event, now) || day < today ? ' over' : ''}`}
    aria-label={`${eventName(event, day, members)}${event.location ? `, at ${event.location}` : ''}${soon ? `, ${soon}` : ''}`}>
    {line ? <>
      <span className="row-time">{event.allDay ? 'All day' : `${toLocal(event.startAt).slice(11)}–${toLocal(event.endAt).slice(11)}`}</span>
      <span className="row-text"><span className="row-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
        <span className="row-note">{details}</span></span>
      <Markers people={people} everyone={everyone} />
    </> : event.allDay ? <>
      <Markers people={people} everyone={everyone} />
      <span className="row-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
      <span className="row-note">{['All day', until].filter(Boolean).join(', ')}</span>
    </> : <>
      <span className="row-time"><span>{toLocal(event.startAt).slice(11)}</span><span>{toLocal(event.endAt).slice(11)}</span></span>
      <span className="row-text"><span className="row-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
        <span className="row-note">{details || names}</span></span>
      <Markers people={people} everyone={everyone} />
    </>}
  </button>
}

/** All-day appointments first, then timed ones by start, with the current time marked on today. */
export function EventList({ events, day, today, now, members, line, onOpen }: {
  events: Appointment[]; day: string; today: string; now: string; members: Member[]; line?: boolean; onOpen: (event: Appointment) => void
}) {
  const allDay = events.filter(event => event.allDay)
  const timed = events.filter(event => !event.allDay).sort((a, b) => Date.parse(a.startAt!) - Date.parse(b.startAt!))
  const isToday = day === today
  const upcoming = isToday ? timed.findIndex(event => toLocal(event.startAt) > now) : -1
  const marker = <div className="now-marker" key="now"><span>Now {now.slice(11)}</span></div>
  const row = (event: Appointment, index?: number) => <EventRow key={eventKey(event)} event={event} day={day} today={today} now={now}
    members={members} onOpen={onOpen} line={line} next={index !== undefined && index === upcoming} />
  return <div className="event-list">
    {allDay.map(event => row(event))}
    {timed.flatMap((event, index) => index === upcoming ? [marker, row(event, index)] : [row(event, index)])}
    {isToday && upcoming < 0 && timed.length > 0 && marker}
  </div>
}
