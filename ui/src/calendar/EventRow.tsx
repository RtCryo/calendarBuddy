import type { CSSProperties } from 'react'
import type { Appointment, Member } from '../api/calendar'
import { appearance, eventKey, eventName, isOver } from './appearance'
import { dayMonth, minutesBetween, spanOf, toLocal } from './dates'
import { Markers } from './MemberMarkers'

const waitLabel = (verb: 'starts' | 'ends', minutes: number) => {
  if (minutes < 60) return `${verb} in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  const hours = Math.round(minutes / 60)
  return `${verb} in ${hours} ${hours === 1 ? 'hour' : 'hours'}`
}

/** One appointment of a day in the day panel and the agenda. */
export function EventRow({ event, day, today, now, members, next, line, onOpen }: {
  event: Appointment; day: string; today: string; now: string; members: Member[]; next?: boolean; line?: boolean; onOpen: (event: Appointment) => void
}) {
  const { people, everyone, tone } = appearance(event, members)
  const [first, last] = spanOf(event)
  const soon = next ? waitLabel('starts', minutesBetween(now, toLocal(event.startAt))) : ''
  const running = day === today && !event.allDay && toLocal(event.startAt) <= now && !isOver(event, now)
  // An appointment that runs past today says its last day instead.
  const wait = running && last === today ? waitLabel('ends', minutesBetween(now, toLocal(event.endAt))) : soon
  const elapsed = running ? minutesBetween(toLocal(event.startAt), now) / minutesBetween(toLocal(event.startAt), toLocal(event.endAt)) * 100 : 0
  // "ends in" already says that a running appointment ends today.
  const until = last === first || (running && last === today) ? '' : `until ${last === today ? 'today' : dayMonth(last)}`
  const details = [event.location, event.allDay ? '' : until, wait].filter(Boolean).join(', ')
  const names = people.map(member => member.name).join(', ')
  return <button type="button" data-event={eventKey(event)} onClick={() => onOpen(event)}
    className={`event-row ${tone}${event.allDay ? ' all-day' : ''}${isOver(event, now) || day < today ? ' over' : ''}${running ? ' running' : ''}`}
    style={running ? { '--elapsed': `${Math.round(elapsed)}%` } as CSSProperties : undefined}
    aria-label={`${eventName(event, day, members)}${event.location ? `, at ${event.location}` : ''}${wait ? `, ${wait}` : ''}`}>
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
  // The current time stands above what is running or still to come.
  const current = isToday ? timed.findIndex(event => !isOver(event, now)) : -1
  const marker = <div className="now-marker" key="now"><span>Now {now.slice(11)}</span></div>
  const row = (event: Appointment, index?: number) => <EventRow key={eventKey(event)} event={event} day={day} today={today} now={now}
    members={members} onOpen={onOpen} line={line} next={index !== undefined && index === upcoming} />
  return <div className="event-list">
    {allDay.map(event => row(event))}
    {timed.flatMap((event, index) => index === current ? [marker, row(event, index)] : [row(event, index)])}
    {isToday && current < 0 && timed.length > 0 && marker}
  </div>
}
