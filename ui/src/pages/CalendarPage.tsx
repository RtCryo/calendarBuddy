import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { calendarApi, DEFAULT_DAY_PANEL_SECONDS, familyApi, GRAPHITE, type Appointment, type Member } from '../api/calendar'
import { useAccount } from '../account/context'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { Stepper } from '../components/Stepper'
import { AgendaIcon, MonthIcon, PlusIcon, UsersIcon, WeekIcon } from '../components/Icons'
import { AgendaView } from '../calendar/AgendaView'
import { AppointmentFlow, type FlowTarget } from '../calendar/AppointmentFlow'
import { eventKey } from '../calendar/appearance'
import { add, display, headingMonth, monday, parse, spanOf, stepMonth, toLocal } from '../calendar/dates'
import { dayColorStyle } from '../calendar/dayColors'
import { DayPanel } from '../calendar/DayPanel'
import { MemberBadge } from '../calendar/MemberMarkers'
import { useIdle } from '../calendar/useIdle'
import { monthWeeks } from '../calendar/layout'
import { MonthView } from '../calendar/MonthView'
import { NARROW, useMediaQuery, WIDE } from '../calendar/useMediaQuery'
import { useNow } from '../calendar/useNow'
import type { ViewProps } from '../calendar/viewProps'
import { WeekView } from '../calendar/WeekView'
import { useDataChanged } from '../voice/changes'
import { ClosedDay } from '../weather/ClosedDay'

type View = 'month' | 'week' | 'agenda'
const views = [
  { value: 'month', label: 'Month', Icon: MonthIcon },
  { value: 'week', label: 'Week', Icon: WeekIcon },
  { value: 'agenda', label: 'Agenda', Icon: AgendaIcon },
] as const

const validDay = (value: string | null) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parse(value).getTime()) ? value : null

/** Narrow screens name months in short, so the heading keeps one line and nothing below it moves. */
function periodLabel(view: View, shown: string, from: string, to: string, narrow: boolean) {
  if (view === 'month') return display(`${headingMonth(shown)}-01`, { month: 'long', year: 'numeric' })
  const last = add(to, -1)
  const month = narrow ? 'short' : 'long'
  const full = display(last, { day: 'numeric', month, year: 'numeric' })
  if (from.slice(0, 7) === last.slice(0, 7)) return `${Number(from.slice(8))}–${full}`
  return `${display(from, { day: 'numeric', month, ...(from.slice(0, 4) !== last.slice(0, 4) && { year: 'numeric' }) })} – ${full}`
}

function range(view: View, shown: string): [string, string] {
  if (view === 'month') return [add(monday(shown), -14), add(monday(shown), 21)]
  if (view === 'week') return [monday(shown), add(monday(shown), 7)]
  return [shown, add(shown, 30)]
}

type Loaded = {
  view: View; from: string; to: string; member: number | undefined; extra: string
  members: Member[]; events: Appointment[]
}
type OpenFlow = { id: number; target: FlowTarget; container: 'panel' | 'dialog' }

export function CalendarPage() {
  const [params, setParams] = useSearchParams()
  const { account, reload } = useAccount()
  const wide = useMediaQuery(WIDE)
  const narrow = useMediaQuery(NARROW)
  const now = toLocal(useNow().toISOString())
  const today = now.slice(0, 10)

  const view: View = views.find(item => item.value === params.get('view'))?.value ?? 'month'
  const day = validDay(params.get('date')) ?? today
  const shown = validDay(params.get('at')) ?? day
  const memberId = Number(params.get('member')) || undefined
  const omitted = (view === 'agenda' && !wide) || (view === 'week' && narrow)
  // Time and weather take the panel until a day is selected. Without a panel, the view's day stays selected.
  const closed = !omitted && params.get('day') !== 'open'
  const [from, to] = range(view, shown)
  /** The selected day is loaded on its own when the calendar has moved away from it. */
  const extra = day < from || day >= to ? day : ''

  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [flow, setFlow] = useState<OpenFlow | null>(null)
  const [discard, setDiscard] = useState<{ action: () => void } | null>(null)
  const [reading, setReading] = useState(false)
  /** Requests are numbered: an answer counts when it is newer than the one shown. */
  const issued = useRef(0)
  const applied = useRef(0)
  const dirty = useRef(false)
  const flowCount = useRef(0)
  const returnTo = useRef<string | null>(null)
  const panel = useRef<HTMLElement>(null)
  const focusTime = useRef(false)

  const inputs = [view, from, to, memberId, extra].join()
  /** What the page shows now, for answers that arrive after it moved on. */
  const wanted = useRef(inputs)
  useLayoutEffect(() => { wanted.current = inputs })

  const load = async () => {
    const ticket = ++issued.current
    const [members, events, aside] = await Promise.all([familyApi.list(), calendarApi.range(from, to, memberId),
      extra ? calendarApi.range(extra, add(extra, 1), memberId) : []])
    if (inputs !== wanted.current) return null
    const known = new Set(events.map(eventKey))
    const all = [...events, ...aside.filter(event => !known.has(eventKey(event)))]
    if (ticket > applied.current) {
      applied.current = ticket
      setLoaded({ view, from, to, member: memberId, extra, members, events: all })
      setError('')
    }
    return all
  }
  const show = () => {
    setError('')
    const loading = load()
    const ticket = issued.current
    return loading.catch(() => {
      if (inputs !== wanted.current || ticket < applied.current) return
      setLoaded(null)
      setError('The calendar could not be loaded. Try again.')
    })
  }

  useEffect(() => {
    void Promise.resolve().then(show)
    // show is recreated on every render; only the range inputs should retrigger it
  }, [view, from, to, memberId, extra, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  // Settings changed on another device of the family show up when the calendar is opened.
  useEffect(() => { void reload() }, [reload])

  // No loading state, so an open dialog or editor and what was typed into it stay. A failure leaves
  // the page as it is; the next refresh tries again.
  useDataChanged(() => { load().catch(() => undefined) })
  const reloadOccurrence = async (stale: Appointment) => {
    const fresh = await load()
    return fresh?.find(item => item.appointmentId === stale.appointmentId && item.occurrenceDate === stale.occurrenceDate)
      ?? fresh?.find(item => item.seriesId !== null && item.seriesId === stale.seriesId && item.occurrenceDate === stale.occurrenceDate) ?? null
  }

  const loading = !error && !(loaded && loaded.view === view && loaded.from === from && loaded.to === to
    && loaded.member === memberId && loaded.extra === extra)
  const members = loaded?.members ?? []
  const generalColor = account?.generalColor ?? GRAPHITE
  const events = loaded?.events ?? []
  const dayLoaded = !!loaded && loaded.member === memberId && ((day >= loaded.from && day < loaded.to) || loaded.extra === day)
  const empty = !loading && !error && !events.some(event => {
    const [first, last] = spanOf(event)
    return first < to && last >= from
  })

  const update = (change: (copy: URLSearchParams) => void, replace = false) => {
    const copy = new URLSearchParams(params)
    change(copy)
    setParams(copy, { replace })
  }
  const set = (copy: URLSearchParams, key: string, value: string | null | false | undefined) => {
    if (value) copy.set(key, value)
    else copy.delete(key)
  }
  /** Sets the selected day and the shown period; `date` is left out while it follows today. */
  const place = (copy: URLSearchParams, selected: string, period: string) => {
    set(copy, 'date', selected !== today && selected)
    set(copy, 'at', period !== selected && period)
  }

  /** Asks before unsaved input in the day panel would be lost. */
  const guard = (action: () => void) => {
    if (flow?.container === 'panel' && dirty.current) setDiscard({ action })
    else action()
  }
  const closePanelFlow = () => { if (flow?.container === 'panel') setFlow(null) }

  const select = (target: string) => {
    const visible = target >= from && target < to
    const sameCenter = view === 'month' ? monday(shown) === monday(target) : view === 'week'
    update(copy => {
      place(copy, target, visible && !sameCenter ? shown : target)
      copy.set('day', 'open')
    })
  }
  const chooseDay = (target: string) => guard(() => { closePanelFlow(); select(target) })
  const step = (direction: number) => {
    const move = (value: string) => view === 'month' ? stepMonth(value, direction) : add(value, direction * (view === 'week' ? 7 : 30))
    update(copy => place(copy, move(day), move(shown)))
  }
  const moveWeek = (weeks: number) => update(copy => place(copy, day, add(shown, weeks * 7)))
  const goToday = () => update(copy => {
    place(copy, today, today)
    copy.set('day', 'open')
  })
  const chooseView = (next: View) => update(copy => {
    set(copy, 'view', next)
    copy.delete('at')
    // The agenda lists the days itself, so it starts with the day closed.
    if (next === 'agenda') copy.delete('day')
  })
  // Closing removes the panel's controls, so focus moves back to the day in the calendar.
  const closeDay = () => {
    update(copy => copy.delete('day'))
    ;(document.querySelector<HTMLElement>(`.calendar-main [data-day="${day}"]`) ?? document.querySelector<HTMLElement>('[data-focus-fallback]'))?.focus()
  }

  const openFlow = (target: FlowTarget, on: string) => guard(() => {
    dirty.current = false
    select(on)
    setFlow({ id: ++flowCount.current, target, container: wide ? 'panel' : 'dialog' })
  })
  const openEvent = (event: Appointment, on: string) => openFlow({ kind: 'event', event }, on)
  const openNew = () => {
    const on = closed ? today : day
    const hour = on === today ? Math.min(23, Number(now.slice(11, 13)) + 1) : 9
    openFlow({ kind: 'new', day: on, hour, participantIds: memberId ? [memberId] : [] }, on)
  }
  const closeFlow = () => {
    returnTo.current = flow?.target.kind === 'event' ? eventKey(flow.target.event) : ''
    dirty.current = false
    setFlow(null)
  }
  const saved = (savedDay: string) => {
    closeFlow()
    select(savedDay)
  }

  // After a step of the panel closes, focus returns to the appointment, or to the day's heading.
  useEffect(() => {
    if (flow || returnTo.current === null) return
    const key = returnTo.current
    returnTo.current = null
    if (document.activeElement && document.activeElement !== document.body) return
    const node = panel.current
    ;(node?.querySelector<HTMLElement>(`[data-event="${key}"]`) ?? node?.querySelector<HTMLElement>('[data-panel-heading]'))?.focus()
  }, [flow])

  const gridView = loaded?.view ?? view
  const gridShown = loaded ? add(loaded.from, loaded.view === 'month' ? 14 : 0) : shown
  const gridDays = loaded ? Array.from({ length: gridView === 'week' ? 7 : 30 }, (_, index) => add(loaded.from, index)) : []
  const common: ViewProps = { members, generalColor, events, today, now, selected: closed ? null : day, onSelect: chooseDay, onOpen: openEvent }
  const inPanel = flow?.container === 'panel'

  /** An unused day or appointment gives way to the time, without a history step. */
  const rest = () => {
    focusTime.current = !!flow || !!panel.current?.contains(document.activeElement)
    returnTo.current = null
    dirty.current = false
    setFlow(null)
    update(copy => copy.delete('day'), true)
  }
  // Only what is merely read closes by itself: the day's list and an appointment's details.
  const restable = !omitted && !discard && (flow ? reading : !closed)
  useIdle(restable ? account?.dayPanelSeconds ?? DEFAULT_DAY_PANEL_SECONDS : 0, rest, params.toString())
  useEffect(() => {
    if (!closed || flow || !focusTime.current) return
    focusTime.current = false
    panel.current?.querySelector<HTMLElement>('[data-panel-heading]')?.focus()
  }, [closed, flow])
  const flowView = flow && <AppointmentFlow key={flow.id} target={flow.target} members={members} container={flow.container}
    onClose={closeFlow} onLeave={guard} onDirtyChange={value => { dirty.current = value }} onReadingChange={setReading} onSaved={saved}
    onChanged={load} onReload={reloadOccurrence} />

  return <div className="calendar-page" style={dayColorStyle(account?.dayColors)}>
    <header className="calendar-header">
      <h1 tabIndex={-1} data-focus-fallback>{periodLabel(view, shown, from, to, narrow)}</h1>
      <Stepper label="Period" previousLabel="Previous period" nextLabel="Next period" onPrevious={() => step(-1)} onNext={() => step(1)}>
        <button type="button" className="button button-secondary today-button" onClick={goToday}>Today</button>
      </Stepper>
      <div className="view-switch" role="group" aria-label="View">{views.map(({ value, label, Icon }) =>
        <IconButton key={value} label={label} icon={<Icon />} aria-pressed={view === value} onClick={() => chooseView(value)} />)}</div>
      <IconButton label="New appointment" icon={<PlusIcon />} className="primary add-button" disabled={!loaded} onClick={openNew} />
    </header>

    <div className="member-filter" role="group" aria-label="Show">
      <IconButton label="Whole family" icon={<UsersIcon />} className="whole" aria-pressed={!memberId}
        onClick={() => update(copy => copy.delete('member'))} />
      {members.map(member => <button key={member.id} type="button" aria-pressed={memberId === member.id} title={member.name}
        onClick={() => update(copy => copy.set('member', String(member.id)))}><MemberBadge member={member} showName /></button>)}
    </div>

    {error && <div role="alert" className="notice notice-error">{error}
      <button type="button" className="button button-secondary" onClick={() => setAttempt(value => value + 1)}>Retry</button></div>}
    {!loading && !error && members.length === 0 && <div className="notice notice-info" role="status">
      Add family members to assign appointments to them. <Link to="/settings">Go to Settings</Link></div>}
    {/* Lies in the gap above the calendar: coming and going, it moves nothing. */}
    <p className="period-status" role="status">{loading ? 'Loading appointments…' : empty ? 'No appointments in this period.' : ''}</p>

    <div className={`calendar-layout view-${gridView}`}>
      <div className="calendar-main">
        {loaded && !error && <>
          {gridView === 'month' && <MonthView {...common} weeks={monthWeeks(gridShown)} month={headingMonth(gridShown)} narrow={narrow}
            onMoveWeek={moveWeek} wheel={wide} />}
          {gridView === 'week' && <WeekView {...common} days={gridDays} narrow={narrow} focus={day} />}
          {gridView === 'agenda' && <AgendaView {...common} days={gridDays} />}
        </>}
      </div>
      {(inPanel || !omitted) && <aside ref={panel} className="day-panel surface" aria-label="Selected day">
        {inPanel ? flowView
          : closed ? <ClosedDay now={now} />
            : <DayPanel day={day} today={today} now={now} members={members} generalColor={generalColor} events={events} ready={dayLoaded && !error}
                onStep={chooseDay} onClose={closeDay} onOpen={event => openEvent(event, day)} />}
      </aside>}
    </div>

    {flow && !inPanel && <Dialog key={flow.id} labelledBy="appointment-title" onClose={closeFlow} className="appointment-dialog">{flowView}</Dialog>}
    {discard && <Dialog labelledBy="discard-title" onClose={() => setDiscard(null)}>
      <h2 id="discard-title">Discard changes?</h2>
      <p>The appointment has input that is not saved.</p>
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" autoFocus onClick={() => setDiscard(null)}>Keep editing</button>
        <button type="button" className="button button-danger" onClick={() => { dirty.current = false; setDiscard(null); discard.action() }}>Discard changes</button>
      </div>
    </Dialog>}
  </div>
}
