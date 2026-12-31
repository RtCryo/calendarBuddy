import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Member } from '../api/calendar'
import { appearance, eventKey, isOver, memberFill } from './appearance'
import { add, fullDate, timeLabel, weekdayNames } from './dates'
import { dayName, dayState } from './dayName'
import { eventsOn, layoutCompactWeek, layoutWeek, type Lane, type WeekLayout } from './layout'
import { DayDots } from './MemberMarkers'
import type { ViewProps } from './viewProps'

/** Heights of a day's number line and of one appointment row, matching the stylesheet. */
const NUMBER_HEIGHT = 34
const ROW_HEIGHT = 27

/** How many appointment rows fit into a week's height, and at least this many. */
function useRows(least: number) {
  const row = useRef<HTMLDivElement>(null)
  const [fitting, setRows] = useState(0)
  useEffect(() => {
    const node = row.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setRows(Math.floor((node.clientHeight - NUMBER_HEIGHT) / ROW_HEIGHT)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [row, Math.max(least, fitting)] as const
}

type WeekProps = ViewProps & {
  week: string[]; month: string; compact: boolean; narrow: boolean; least: number
  onKey: (event: React.KeyboardEvent, day: string) => void
}

const shortMonth = (day: string) => fullDate(day).split(' ')[2].slice(0, 3)

/** An appointment in a cell, for reading only: a click falls through to the day, whose panel opens it. */
function Entry({ item, past, members, generalColor, now }: { item: Lane; past: boolean; members: Member[]; generalColor: string; now: string }) {
  const { event, bar } = item
  return <span data-entry={eventKey(event)} className={`lane appointment ${bar ? 'bar' : 'entry'}${past || isOver(event, now) ? ' over' : ''}`}
    style={{ ...memberFill(appearance(event, members, generalColor).colors), '--row': item.row, '--span': item.to - item.from + 1 } as CSSProperties}>
    {!bar && <span className="entry-time">{timeLabel(event)}</span>}
    <span className="entry-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
  </span>
}

function Week({ week, month, compact, narrow, least, members, generalColor, events, today, now, selected, onSelect, onKey }: WeekProps) {
  const [row, rows] = useRows(least)
  const small = compact && !narrow ? layoutCompactWeek(week, events) : null
  const layout: WeekLayout | null = narrow || small ? null : layoutWeek(week, events, rows)
  const items = small?.items ?? layout?.items ?? []
  return <div role="row" ref={row} className={`month-week${compact ? ' compact' : ''}`}>
    {week.map((day, index) => {
      const dayEvents = eventsOn(events, day)
      const isToday = day === today
      const named = day.endsWith('-01') || (index === 0 && day.slice(0, 7) !== month)
      const more = layout?.hidden[index] ?? 0
      const summary = small?.summaries[index]
      return <div key={day} role="gridcell" aria-current={isToday ? 'date' : undefined} aria-selected={day === selected}
        className={`month-day ${dayState(day, today, selected)}`}>
        <button type="button" className="day-select" data-day={day} onClick={() => onSelect(day)} onKeyDown={event => onKey(event, day)}
          aria-label={dayName(day, today, dayEvents, members, narrow)}>
          <span className="day-label">
            <span className="day-number">{Number(day.slice(-2))}</span>
            {named && <span className="day-month">{shortMonth(day)}</span>}
            {isToday && !narrow && <span className="today-word">Today</span>}
          </span>
          {narrow && <DayDots events={dayEvents} members={members} generalColor={generalColor} />}
        </button>
        {items.filter(item => item.from === index).map(item =>
          <Entry key={eventKey(item.event)} item={item} past={week[item.to] < today} members={members} generalColor={generalColor} now={now} />)}
        {summary && <span className="lane summary" aria-hidden="true">
          <DayDots events={summary} members={members} generalColor={generalColor} />
          {summary.length} events</span>}
        {more > 0 && <button type="button" className="lane more-button" style={{ '--row': rows - 1, '--span': 1 } as CSSProperties}
          onClick={() => onSelect(day)} aria-label={`${more} more appointments on ${fullDate(day)}`}>+{more} more</button>}
      </div>
    })}
  </div>
}

export function MonthView({ weeks, month, narrow, equal = narrow, least = 3, onMoveWeek, wheel, ...props }: ViewProps & {
  weeks: string[][]; month: string
  /** Markers instead of appointments. */
  narrow: boolean
  /** All weeks have the same height, so none is compact. */
  equal?: boolean
  /** Appointment rows of a week at least. */
  least?: number
  /** Moves the grid by whole weeks; the selected day stays. */
  onMoveWeek: (weeks: number) => void
  wheel: boolean
}) {
  const grid = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const move = useRef(onMoveWeek)
  useEffect(() => { move.current = onMoveWeek })

  const focusDay = (day: string) => grid.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)

  useEffect(() => {
    if (!pendingFocus.current) return
    const target = focusDay(pendingFocus.current)
    if (target) { target.focus(); pendingFocus.current = null }
  })

  useEffect(() => {
    const node = grid.current
    if (!node || !wheel) return
    let travelled = 0
    const onWheel = (event: WheelEvent) => {
      const page = document.documentElement
      // While the page itself scrolls, the wheel keeps its normal meaning.
      if (page.scrollHeight > page.clientHeight || event.ctrlKey || !event.deltaY) return
      event.preventDefault()
      travelled += event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY
      if (Math.abs(travelled) < 80) return
      move.current(Math.sign(travelled))
      travelled = 0
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [wheel])

  const onKey = (event: React.KeyboardEvent, day: string) => {
    const page = ({ PageUp: -1, PageDown: 1 } as Record<string, number>)[event.key]
    const delta = page ? page * 7 : ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[event.key]
    if (!delta) return
    event.preventDefault()
    const target = add(day, delta)
    const next = !page && focusDay(target)
    if (next) next.focus()
    else {
      pendingFocus.current = target
      onMoveWeek(Math.sign(delta))
    }
  }

  return <div ref={grid} className="month-grid surface" role="grid" aria-label="Month calendar">
    <div role="row" className="weekday-row">{weekdayNames.map(day => <div key={day} className="weekday-heading" role="columnheader">
      <span aria-hidden="true">{narrow ? day[0] : day[0] + day.slice(1, 3).toLowerCase()}</span>
      <span className="sr-only">{day[0] + day.slice(1).toLowerCase()}</span></div>)}</div>
    {weeks.map((week, index) => <Week key={week[0]} {...props} week={week} month={month} narrow={narrow} least={least} compact={index < 2 && !equal} onKey={onKey} />)}
  </div>
}
