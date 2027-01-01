import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Member } from '../api/calendar'
import { appearance, eventKey, isOver, memberFill } from './appearance'
import { add, addMonths, fullDate, monthShort, timeLabel, weekdayNames } from './dates'
import { dayName, dayState } from './dayName'
import { eventsOn, layoutWeek, type Lane } from './layout'
import { DayDots } from './MemberMarkers'
import type { ViewProps } from './viewProps'
import { useTexts } from '../i18n/language'

/** Heights of a day's number line and of one appointment row with the gap below it, matching the stylesheet. */
const ROOMY = { number: 33, row: 27, gap: 3 }
/** For a week too low for two roomy rows. */
const TIGHT = { number: 27, row: 22, gap: 2 }
const fitting = (height: number, { number, row, gap }: typeof ROOMY) => Math.floor((height - number + gap) / row)

/** How many appointment rows fit into a week's height, and whether they have to be lower for it. */
function useRows() {
  const row = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  useEffect(() => {
    const node = row.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setHeight(node.clientHeight))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  // Not measured yet.
  if (height === null) return [row, 3, false] as const
  const tight = fitting(height, ROOMY) < 2
  return [row, Math.max(1, fitting(height, tight ? TIGHT : ROOMY)), tight] as const
}

type WeekProps = ViewProps & {
  week: string[]; month: string; narrow: boolean
  onKey: (event: React.KeyboardEvent, day: string) => void
}

/** An appointment in a cell, for reading only: a click falls through to the day, whose panel opens it. */
function Entry({ item, past, members, generalColor, now }: { item: Lane; past: boolean; members: Member[]; generalColor: string; now: string }) {
  const t = useTexts()
  const { event, bar } = item
  return <span data-entry={eventKey(event)} className={`lane appointment ${bar ? 'bar' : 'entry'}${past || isOver(event, now) ? ' over' : ''}`}
    style={{ ...memberFill(appearance(event, members, generalColor).colors), '--row': item.row, '--span': item.to - item.from + 1 } as CSSProperties}>
    {!bar && <span className="entry-time">{timeLabel(event, t)}</span>}
    <span className="entry-title">{event.title}{event.recurring && <span aria-hidden="true"> ↻</span>}</span>
  </span>
}

function Week({ week, month, narrow, members, generalColor, events, today, now, selected, onSelect, onKey }: WeekProps) {
  const t = useTexts()
  const [row, rows, tight] = useRows()
  const layout = narrow ? null : layoutWeek(week, events, rows)
  return <div role="row" ref={row} className={`month-week${tight ? ' tight' : ''}`}>
    {week.map((day, index) => {
      const dayEvents = eventsOn(events, day)
      const isToday = day === today
      const other = day.slice(0, 7) !== month
      const named = other && (day.endsWith('-01') || index === 0)
      const more = layout?.hidden[index] ?? 0
      return <div key={day} role="gridcell" aria-current={isToday ? 'date' : undefined} aria-selected={day === selected}
        className={`month-day ${dayState(day, today, selected)}${other ? ' other-month' : ''}`}>
        <button type="button" className="day-select" data-day={day} onClick={() => onSelect(day)} onKeyDown={event => onKey(event, day)}
          aria-label={dayName(day, today, dayEvents, members, t, narrow)}>
          <span className="day-label">
            <span className="day-number">{Number(day.slice(-2))}</span>
            {named && <span className="day-month">{monthShort(day, t)}</span>}
            {isToday && !narrow && <span className="today-word">{t.common.today}</span>}
          </span>
          {narrow && <DayDots events={dayEvents} members={members} generalColor={generalColor} />}
        </button>
        {layout?.items.filter(item => item.from === index).map(item =>
          <Entry key={eventKey(item.event)} item={item} past={week[item.to] < today} members={members} generalColor={generalColor} now={now} />)}
        {more > 0 && <button type="button" className="lane more-button" style={{ '--row': rows - 1, '--span': 1 } as CSSProperties}
          onClick={() => onSelect(day)} aria-label={t.calendar.moreOn(more, fullDate(day, t))}>{t.calendar.more(more)}</button>}
      </div>
    })}
  </div>
}

export function MonthView({ weeks, month, narrow, onMoveMonth, wheel, ...props }: ViewProps & {
  weeks: string[][]; month: string
  /** Markers instead of appointments. */
  narrow: boolean
  /** Shows the month that many later, or the month of the given day; the selected day stays. */
  onMoveMonth: (to: number | string) => void
  wheel: boolean
}) {
  const t = useTexts()
  const grid = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const move = useRef(onMoveMonth)
  useEffect(() => { move.current = onMoveMonth })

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
    let moved = -Infinity
    const onWheel = (event: WheelEvent) => {
      const page = document.documentElement
      // While the page itself scrolls, the wheel keeps its normal meaning.
      if (page.scrollHeight > page.clientHeight || event.ctrlKey || !event.deltaY) return
      event.preventDefault()
      // The rest of one push on a touchpad is not another month.
      if (event.timeStamp - moved < 250) return
      travelled += event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY
      if (Math.abs(travelled) < 80) return
      move.current(Math.sign(travelled))
      moved = event.timeStamp
      travelled = 0
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [wheel])

  const onKey = (event: React.KeyboardEvent, day: string) => {
    const page = ({ PageUp: -1, PageDown: 1 } as Record<string, number>)[event.key]
    const delta = page ?? ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[event.key]
    if (!delta) return
    event.preventDefault()
    const target = page ? addMonths(day, page) : add(day, delta)
    const next = !page && focusDay(target)
    if (next) next.focus()
    else {
      pendingFocus.current = target
      onMoveMonth(target)
    }
  }

  return <div ref={grid} className="month-grid surface" style={{ '--weeks': weeks.length } as CSSProperties} role="grid" aria-label={t.calendar.monthGrid}>
    <div role="row" className="weekday-row">{weekdayNames.map((day, index) => <div key={day} className="weekday-heading" role="columnheader">
      <span aria-hidden="true">{(narrow ? t.dates.weekdaysNarrow : t.dates.weekdaysShort)[index]}</span>
      <span className="sr-only">{t.dates.weekdays[index]}</span></div>)}</div>
    {weeks.map((week, index) => <Week key={index} {...props} week={week} month={month} narrow={narrow} onKey={onKey} />)}
  </div>
}
