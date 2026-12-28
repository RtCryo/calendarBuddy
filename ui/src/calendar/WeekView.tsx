import { useLayoutEffect, useRef } from 'react'
import { appearance, eventKey, eventName, isOver } from './appearance'
import { fullDate, timeLabel, toLocal } from './dates'
import { dayName, dayState } from './dayName'
import { EventRow } from './EventRow'
import { eventsOn, HOUR_HEIGHT, layoutDay } from './layout'
import { Markers } from './MemberMarkers'
import type { ViewProps } from './viewProps'

const hourText = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export function WeekView({ days, narrow, members, events, today, now, selected, onSelect, onOpen }: ViewProps & { days: string[]; narrow: boolean }) {
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { if (scroller.current) scroller.current.scrollTop = 7 * HOUR_HEIGHT }, [])
  // At narrow widths the grid shows one day: the selected one, else today or the first of the week.
  const shown = selected && days.includes(selected) ? selected : days.includes(today) ? today : days[0]
  const columns = narrow ? [shown] : days
  const minutesNow = Number(now.slice(11, 13)) * 60 + Number(now.slice(14, 16))

  return <>
    {narrow && <div className="week-strip" role="group" aria-label="Days of the week">{days.map(day => {
      const dayEvents = eventsOn(events, day)
      return <button key={day} type="button" data-day={day} className={`strip-day ${dayState(day, today, selected)}`}
        aria-pressed={day === shown} aria-current={day === today ? 'date' : undefined} onClick={() => onSelect(day)}
        aria-label={dayName(day, today, dayEvents, members, true)}>
        <span>{day === today ? 'Today' : fullDate(day).slice(0, 3)}</span>
        <span className="day-number">{Number(day.slice(-2))}</span>
        <span className="day-dots" aria-hidden="true">{members.filter(member => dayEvents.some(event => event.participantIds.includes(member.id)))
          .map(member => <span key={member.id} className={`dot member-${member.color}`} />)}</span>
      </button>
    })}</div>}
    <div className={`week-wrap surface${narrow ? ' single' : ''}`} role="group" aria-label="Week calendar">
      {!narrow && <div className="week-head" role="row"><span role="columnheader"><span className="sr-only">Time</span></span>
        {days.map(day => <span key={day} role="columnheader" aria-current={day === today ? 'date' : undefined} className={dayState(day, today, selected)}>
          <button type="button" className="week-day-button" data-day={day} aria-pressed={day === selected} onClick={() => onSelect(day)}
            aria-label={dayName(day, today, eventsOn(events, day), members)}>
            <span>{day === today ? 'Today' : fullDate(day).slice(0, 3)}</span> <span className="day-number">{Number(day.slice(-2))}</span></button></span>)}</div>}
      <div className="week-all-day" role="row"><strong role="rowheader" className={narrow ? 'sr-only' : ''}>All day</strong>
        {columns.map(day => <div key={day} role="gridcell" className={dayState(day, today, null)}>
          {eventsOn(events, day).filter(event => event.allDay).map(event => <EventRow key={eventKey(event)} event={event} day={day}
            today={today} now={now} members={members} onOpen={item => onOpen(item, day)} />)}</div>)}</div>
      <div className="hour-scroll" ref={scroller} tabIndex={0} aria-label="Hourly schedule, scrolls vertically" role="region">
        <div className="hour-grid">{Array.from({ length: 24 }, (_, hour) => <div className="hour-row" key={hour}>
          <span>{hourText(hour)}</span>
          {columns.map(day => <div key={day} className={`hour-cell ${dayState(day, today, null)}`}><button type="button" tabIndex={-1}
            aria-label={`Select ${fullDate(day)} at ${hourText(hour)}`} onClick={() => onSelect(day)} /></div>)}</div>)}</div>
        <div className="week-events-layer">{columns.map(day => <div className="week-events-day" key={day}>
          {layoutDay(day, eventsOn(events, day).filter(event => !event.allDay)).map(({ event, start, end, column, columns: width }) => {
            const { people, everyone, tone } = appearance(event, members)
            return <div key={eventKey(event)} className="week-event-position"
              style={{ top: `${start / 60 * HOUR_HEIGHT}px`, height: `${Math.max(28, (end - start) / 60 * HOUR_HEIGHT)}px`, left: `${column / width * 100}%`, width: `${100 / width}%` }}>
              <button type="button" data-event={eventKey(event)} className={`block ${tone}${end - start <= 60 ? ' short' : ''}${isOver(event, now) ? ' over' : ''}`}
                aria-label={eventName(event, day, members)} onClick={() => onOpen(event, day)}>
                <span className="entry-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
                <span className="entry-time">{timeLabel(event)}–{toLocal(event.endAt).slice(11)}</span>
                <Markers people={people} everyone={everyone} />
              </button></div>
          })}
          {day === today && <div className="now-line" style={{ top: `${minutesNow / 60 * HOUR_HEIGHT}px` }}><span className="sr-only">Now {now.slice(11)}</span></div>}
        </div>)}</div>
      </div>
    </div>
  </>
}
