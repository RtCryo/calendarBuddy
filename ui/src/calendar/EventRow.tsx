import type { CSSProperties } from 'react'
import type { Appointment, Member } from '../api/calendar'
import { appearance, eventKey, eventName, isOver, memberFill } from './appearance'
import { dayMonth, minutesBetween, spanOf, toLocal } from './dates'
import { useTexts } from '../i18n/language'
import type { Texts } from '../i18n/en'

const waitLabel = (verb: 'starts' | 'ends', minutes: number, t: Texts) => minutes < 60
  ? t.event[`${verb}InMinutes`](minutes) : t.event[`${verb}InHours`](Math.round(minutes / 60))

/** One appointment of a day in the day panel and the agenda. */
export function EventRow({ event, day, today, now, members, generalColor, next, line, onOpen }: {
  event: Appointment; day: string; today: string; now: string; members: Member[]; generalColor: string; next?: boolean; line?: boolean; onOpen: (event: Appointment) => void
}) {
  const t = useTexts()
  const { people, everyone, general, colors } = appearance(event, members, generalColor)
  const [first, last] = spanOf(event)
  const soon = next ? waitLabel('starts', minutesBetween(now, toLocal(event.startAt)), t) : ''
  const running = day === today && !event.allDay && toLocal(event.startAt) <= now && !isOver(event, now)
  // An appointment that runs past today says its last day instead.
  const wait = running && last === today ? waitLabel('ends', minutesBetween(now, toLocal(event.endAt)), t) : soon
  const elapsed = running ? minutesBetween(toLocal(event.startAt), now) / minutesBetween(toLocal(event.startAt), toLocal(event.endAt)) * 100 : 0
  // "ends in" already says that a running appointment ends today.
  const until = last === first || (running && last === today) ? ''
    : last === today ? t.event.untilToday : t.event.until(dayMonth(last, t))
  const who = general ? t.common.general : everyone ? t.common.wholeFamily : people.map(member => member.name).join(', ')
  // The panel's all-day row says at its end until when it lasts.
  const details = [event.location, event.allDay && !line ? '' : until, wait].filter(Boolean).join(', ')
  const text = <span className="row-text"><span className="row-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
    <span className="row-note">{[who, details].filter(Boolean).join(' · ')}</span></span>
  return <button type="button" data-event={eventKey(event)} onClick={() => onOpen(event)}
    className={`appointment event-row${event.allDay ? ' all-day' : ''}${isOver(event, now) || day < today ? ' over' : ''}${running ? ' running' : ''}`}
    style={{ ...memberFill(colors), ...(running && { '--elapsed': `${Math.round(elapsed)}%` }) } as CSSProperties}
    aria-label={[eventName(event, day, members, t), event.location && t.event.at(event.location), wait].filter(Boolean).join(', ')}>
    {line ? <>
      <span className="row-time">{event.allDay ? t.common.allDay : `${toLocal(event.startAt).slice(11)}–${toLocal(event.endAt).slice(11)}`}</span>
      {text}
    </> : event.allDay ? <>
      {text}
      <span className="row-note">{[t.common.allDay, until].filter(Boolean).join(', ')}</span>
    </> : <>
      <span className="row-time"><span>{toLocal(event.startAt).slice(11)}</span><span>{toLocal(event.endAt).slice(11)}</span></span>
      {text}
    </>}
  </button>
}

/** All-day appointments first, then timed ones by start, with the current time marked on today. */
export function EventList({ events, day, today, now, members, generalColor, line, onOpen }: {
  events: Appointment[]; day: string; today: string; now: string; members: Member[]; generalColor: string; line?: boolean; onOpen: (event: Appointment) => void
}) {
  const t = useTexts()
  const allDay = events.filter(event => event.allDay)
  const timed = events.filter(event => !event.allDay).sort((a, b) => Date.parse(a.startAt!) - Date.parse(b.startAt!))
  const isToday = day === today
  const upcoming = isToday ? timed.findIndex(event => toLocal(event.startAt) > now) : -1
  // The current time stands above what is running or still to come.
  const current = isToday ? timed.findIndex(event => !isOver(event, now)) : -1
  const marker = <div className="now-marker" key="now"><span>{t.calendar.now(now.slice(11))}</span></div>
  const row = (event: Appointment, index?: number) => <EventRow key={eventKey(event)} event={event} day={day} today={today} now={now}
    members={members} generalColor={generalColor} onOpen={onOpen} line={line} next={index !== undefined && index === upcoming} />
  return <div className="event-list">
    {allDay.map(event => row(event))}
    {timed.flatMap((event, index) => index === current ? [marker, row(event, index)] : [row(event, index)])}
    {isToday && current < 0 && timed.length > 0 && marker}
  </div>
}
