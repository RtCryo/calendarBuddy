import { useEffect, useRef, useState } from 'react'
import { IconButton } from '../components/IconButton'
import { CalendarIcon, CloseIcon } from '../components/Icons'
import { Stepper } from '../components/Stepper'
import type { Appointment, Member } from '../api/calendar'
import { add, relativeDay, shortDate } from './dates'
import { EventList } from './EventRow'
import { eventsOn } from './layout'

const FADE_AFTER = 3000

/**
 * The selected day beside or below the calendar. Pressing it shows the close button, which fades
 * out again; it stays reachable by keyboard.
 */
export function DayPanel({ day, today, now, members, generalColor, events, ready, sheet = false, onStep, onClose, onOpen }: {
  day: string; today: string; now: string; members: Member[]; generalColor: string; events: Appointment[]
  /** False while the day's appointments are not loaded yet. */
  ready: boolean
  /** In the sheet the close button is always visible. */
  sheet?: boolean
  onStep: (day: string) => void
  onClose: () => void
  onOpen: (event: Appointment) => void
}) {
  const [shown, setShown] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const restart = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShown(false), FADE_AFTER)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const list = eventsOn(events, day)
  const count = !ready ? 'loading' : list.length === 1 ? '1 appointment' : `${list.length || 'no'} appointments`

  return <div className="day-view" onPointerDown={() => { setShown(true); restart() }}
    onPointerMove={() => { if (shown) restart() }} onFocus={() => { if (shown) restart() }}
    onKeyDown={event => {
      if (shown) restart()
      if (event.key === 'Escape') { event.stopPropagation(); onClose() }
    }}>
    <header className="day-header">
      <Stepper label="Day" previousLabel="Previous day" nextLabel="Next day" onPrevious={() => onStep(add(day, -1))} onNext={() => onStep(add(day, 1))} />
      <div className="day-title"><h2 id="day-title" tabIndex={-1} data-panel-heading>{shortDate(day)}</h2>
        <p>{relativeDay(day, today)}, {count}</p></div>
      <IconButton label="Close day" icon={<CloseIcon />} className={`quiet day-close${shown || sheet ? '' : ' faded'}`} onClick={onClose} />
    </header>
    <div className="panel-scroll">
      {ready && (list.length
        ? <EventList events={list} day={day} today={today} now={now} members={members} generalColor={generalColor} onOpen={onOpen} />
        : <div className="free-day"><CalendarIcon size={36} /><h3>Nothing planned</h3>
            <p>{members.length > 1 ? 'The whole family is free.' : 'This day is free.'}</p></div>)}
    </div>
  </div>
}
