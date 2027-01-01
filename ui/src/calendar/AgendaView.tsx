import { monthShort, weekdayShort } from './dates'
import { dayName, dayState } from './dayName'
import { EventList } from './EventRow'
import { eventsOn } from './layout'
import type { ViewProps } from './viewProps'
import { useTexts } from '../i18n/language'

export function AgendaView({ days, members, generalColor, events, today, now, selected, onSelect, onOpen }: ViewProps & { days: string[] }) {
  const t = useTexts()
  const groups = days.map(day => ({ day, items: eventsOn(events, day) })).filter(group => group.items.length > 0)
  // Unlike an empty grid, an empty list looks broken. The page tells it to a screen reader.
  if (groups.length === 0) return <p className="agenda-empty" aria-hidden="true">{t.calendar.empty}</p>
  return <div className="agenda-list surface" role="list" aria-label={t.calendar.views.agenda}>{groups.map(({ day, items }) =>
    <section key={day} role="listitem" className={`agenda-day ${dayState(day, today, selected)}`} aria-labelledby={`agenda-${day}`}>
      <h2 id={`agenda-${day}`}>
        <button type="button" className="agenda-date" data-day={day} aria-pressed={day === selected} aria-current={day === today ? 'date' : undefined}
          aria-label={dayName(day, today, items, members, t)} onClick={() => onSelect(day)}>
          <span className="day-number">{Number(day.slice(-2))}</span>{' '}
          {day === today ? <span className="today-word">{t.common.today}</span>
            : <span className="agenda-weekday">{weekdayShort(day, t)}{day.endsWith('-01') && ` ${monthShort(day, t)}`}</span>}
        </button></h2>
      <EventList line events={items} day={day} today={today} now={now} members={members} generalColor={generalColor} onOpen={event => onOpen(event, day)} />
    </section>)}</div>
}
