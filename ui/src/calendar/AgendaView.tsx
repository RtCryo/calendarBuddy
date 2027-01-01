import { dayMonth, fullDate } from './dates'
import { dayName, dayState } from './dayName'
import { EventList } from './EventRow'
import { eventsOn } from './layout'
import type { ViewProps } from './viewProps'

export function AgendaView({ days, members, generalColor, events, today, now, selected, onSelect, onOpen }: ViewProps & { days: string[] }) {
  const groups = days.map(day => ({ day, items: eventsOn(events, day) })).filter(group => group.items.length > 0)
  // Unlike an empty grid, an empty list looks broken. The page tells it to a screen reader.
  if (groups.length === 0) return <p className="agenda-empty" aria-hidden="true">No appointments</p>
  return <div className="agenda-list surface" role="list" aria-label="Agenda">{groups.map(({ day, items }) =>
    <section key={day} role="listitem" className={`agenda-day ${dayState(day, today, selected)}`} aria-labelledby={`agenda-${day}`}>
      <h2 id={`agenda-${day}`}>
        <button type="button" className="agenda-date" data-day={day} aria-pressed={day === selected} aria-current={day === today ? 'date' : undefined}
          aria-label={dayName(day, today, items, members)} onClick={() => onSelect(day)}>
          <span className="day-number">{Number(day.slice(-2))}</span>{' '}
          {day === today ? <span className="today-word">Today</span>
            : <span className="agenda-weekday">{fullDate(day).slice(0, 3)}{day.endsWith('-01') && ` ${dayMonth(day).split(' ')[1].slice(0, 3)}`}</span>}
        </button></h2>
      <EventList line events={items} day={day} today={today} now={now} members={members} generalColor={generalColor} onOpen={event => onOpen(event, day)} />
    </section>)}</div>
}
