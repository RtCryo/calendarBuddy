import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { calendarApi, type Appointment, type AppointmentInput, type Member, type Recurrence } from '../api/calendar'
import { IconButton } from '../components/IconButton'
import { BackIcon, CheckIcon, ClockIcon, CloseIcon, EditIcon, EndDateIcon, NoteIcon, PinIcon, RepeatIcon, TrashIcon, UsersIcon } from '../components/Icons'
import { MemberBadge } from './MemberMarkers'
import { add, addMinutes, dateRangeLabel, diffDays, emptyInput, minutesBetween, scheduleChanged, shortDate, toInput, toPayload, weekdayNames, weekdayOf } from './dates'
import { isGeneral } from './appearance'
import { applyToSeries } from './series'
import { validate, type Errors } from './validation'

type Step = 'details' | 'edit' | 'scope-save' | 'warn-reset' | 'scope-delete' | 'confirm-delete' | 'conflict'
export type FlowTarget =
  | { kind: 'new'; day: string; hour: number; participantIds: number[] }
  | { kind: 'event'; event: Appointment }

const units = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' } as const

const repeatLabel = (rule: Recurrence | null) => {
  if (!rule) return 'Repeats'
  const unit = units[rule.frequency]
  const every = rule.interval === 1 ? `every ${unit}` : `every ${rule.interval} ${unit}s`
  const end = rule.until ? `, until ${rule.until}` : rule.count ? `, ${rule.count} times` : ''
  return `Repeats ${every}${end}`
}

type Revealable = 'end' | 'repeat' | 'location' | 'notes'

const isComplete = (value: string | null) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value ?? '')
const dayOf = (value: string | null) => (value ?? '').split('T')[0]
const timeOf = (value: string | null) => (value ?? '').split('T')[1] ?? ''

/**
 * Details, editor, and follow-up steps of one appointment. It knows nothing about its container:
 * the day panel renders it in place of the day, the dialog below the breakpoint.
 */
export function AppointmentFlow({ target, members, container, onClose, onDismiss, onLeave, onDirtyChange, onReadingChange, onSaved, onChanged, onReload }: {
  target: FlowTarget
  members: Member[]
  container: 'panel' | 'dialog'
  onClose: () => void
  /** In the sheet, Escape on the details closes the sheet instead of going back to the day. */
  onDismiss?: () => void
  /** Leaves the current step through `action`, after asking when unsaved input would be lost. */
  onLeave: (action: () => void) => void
  onDirtyChange: (dirty: boolean) => void
  /** Whether only the details are shown, so that nothing is lost when an unused page closes them. */
  onReadingChange: (reading: boolean) => void
  /** After saving, with the day on which the appointment starts. */
  onSaved: (day: string) => void
  onChanged: () => Promise<unknown>
  /** Re-reads the calendar and returns the current version of the occurrence, or null when it is gone. */
  onReload: (event: Appointment) => Promise<Appointment | null>
}) {
  const isNew = target.kind === 'new'
  const root = useRef<HTMLDivElement>(null)
  const [event, setEvent] = useState<Appointment | null>(target.kind === 'event' ? target.event : null)
  const [series, setSeries] = useState<Appointment | null>(null)
  const [step, setStep] = useState<Step>(isNew ? 'edit' : 'details')
  const [draft, setDraft] = useState<AppointmentInput>(() => target.kind === 'new'
    ? { ...emptyInput(target.day, target.hour), participantIds: target.participantIds } : toInput(target.event))
  const [baseline, setBaseline] = useState<AppointmentInput>(draft)
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [opened, setOpened] = useState<Partial<Record<Revealable, boolean>>>({})
  const [revealed, setRevealed] = useState<Revealable | null>(null)
  /** The last complete length in minutes, kept when the start changes. */
  const length = useRef(60)

  const seriesId = event?.recurring ? event.seriesId ?? event.appointmentId : null
  useEffect(() => {
    if (seriesId === null || !event) return
    let live = true
    calendarApi.get(seriesId).then(found => {
      if (!live) return
      setSeries(found)
      setLoadError('')
      const form = { ...toInput(event), recurrence: found.recurrence, version: found.version }
      setDraft(form)
      setBaseline(form)
    }).catch(() => { if (live) setLoadError('The repeat settings could not be loaded. Close the dialog and try again.') })
    return () => { live = false }
  }, [seriesId, event])

  const startDay = (draft.allDay ? draft.startDate : draft.startAt?.slice(0, 10))
    || (target.kind === 'new' ? target.day : target.event.occurrenceDate)

  const patch = (next: Partial<AppointmentInput>) => setDraft(current => ({ ...current, ...next }))
  const patchRule = (next: Partial<Recurrence>) => setDraft(current => ({ ...current, recurrence: { ...current.recurrence!, ...next } }))

  const open = (field: Revealable) => setOpened(current => ({ ...current, [field]: true }))
  const reveal = (field: Revealable) => { open(field); setRevealed(field) }

  const setStart = (day: string, time: string) => {
    if (isComplete(draft.startAt) && isComplete(draft.endAt)) length.current = Math.max(0, minutesBetween(draft.startAt!, draft.endAt!))
    const startAt = `${day}T${time}`
    const endAt = isComplete(startAt) ? addMinutes(startAt, length.current)
      : dayOf(draft.endAt) === dayOf(draft.startAt) ? `${day}T${timeOf(draft.endAt)}` : draft.endAt
    patch({ startAt, endAt })
  }
  const setStartDate = (day: string) => {
    const span = draft.startDate && draft.endDate ? Math.max(0, diffDays(draft.startDate, draft.endDate)) : 0
    patch({ startDate: day, endDate: day ? add(day, span) : draft.endDate })
  }

  const toggleAllDay = (allDay: boolean) => {
    const from = draft.allDay ? draft.startDate! : draft.startAt!.slice(0, 10)
    const to = draft.allDay ? draft.endDate! : draft.endAt!.slice(0, 10)
    patch(allDay ? { allDay, startAt: null, endAt: null, startDate: from, endDate: to }
      : { allDay, startDate: null, endDate: null, startAt: `${from}T09:00`, endAt: `${to}T10:00` })
  }

  const setFrequency = (value: string) => {
    if (!value) { patch({ recurrence: null }); return }
    const previous = draft.recurrence
    patch({ recurrence: { frequency: value as Recurrence['frequency'], interval: previous?.interval ?? 1,
      weekdays: previous?.weekdays.length ? previous.weekdays : [weekdayOf(startDay)],
      until: previous?.until ?? null, count: previous?.count ?? null } })
  }

  const persist = async (scope: 'this' | 'all' | null) => {
    setBusy(true)
    setFailure('')
    try {
      if (isNew) await calendarApi.create(toPayload(draft))
      else if (!event!.recurring) await calendarApi.update(event!.appointmentId, toPayload({ ...draft, version: event!.version }))
      else if (scope === 'this') {
        await calendarApi.update(series!.appointmentId, toPayload({ ...draft, recurrence: null, version: series!.version }), 'this', event!.occurrenceDate)
      } else await calendarApi.update(series!.appointmentId, toPayload(applyToSeries(series!, toInput(series!), baseline, draft)), 'all')
      await onChanged()
      onSaved(startDay)
    } catch (reason) {
      if (axios.isAxiosError(reason) && reason.response?.status === 409) setStep('conflict')
      else { setFailure('The appointment could not be saved. Check the dates and try again.'); setStep('edit') }
    } finally { setBusy(false) }
  }

  const submit = (domEvent: React.FormEvent) => {
    domEvent.preventDefault()
    const found = validate(draft)
    setErrors(found)
    if (Object.keys(found).length) return
    if (!isNew && event!.recurring) setStep('scope-save')
    else void persist(null)
  }

  const chooseSave = (scope: 'this' | 'all') => {
    if (scope === 'all' && scheduleChanged(baseline, draft)) setStep('warn-reset')
    else void persist(scope)
  }

  const remove = async (scope: 'this' | 'all' | null) => {
    setBusy(true)
    setFailure('')
    try {
      if (scope === null) await calendarApi.remove(event!.appointmentId, event!.version)
      else await calendarApi.remove(series!.appointmentId, series!.version, scope, event!.occurrenceDate)
      await onChanged()
      onClose()
    } catch (reason) {
      if (axios.isAxiosError(reason) && reason.response?.status === 409) setStep('conflict')
      else { setFailure('The appointment could not be deleted. Try again.'); setStep('details') }
    } finally { setBusy(false) }
  }

  const reloadAppointment = async () => {
    setBusy(true)
    try {
      const fresh = await onReload(event!)
      if (!fresh) { onClose(); return }
      const form = toInput(fresh)
      setEvent(fresh)
      setSeries(null)
      setDraft(form)
      setBaseline(form)
      setErrors({})
      setFailure('')
      setStep('details')
    } catch { setFailure('The calendar could not be reloaded. Try again.') }
    finally { setBusy(false) }
  }

  const heading = isNew ? 'New appointment' : step === 'edit' || step === 'scope-save' || step === 'warn-reset' ? 'Edit appointment'
    : step === 'details' ? event!.title : step === 'conflict' ? 'Appointment changed' : 'Delete appointment'
  const field = (name: keyof Errors) => ({ 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': errors[name] ? `error-${name}` : undefined })
  const fieldError = (name: keyof Errors) => errors[name] && <small id={`error-${name}`} className="field-error" aria-hidden="true">{errors[name]}</small>
  const participants = members.filter(member => event?.participantIds.includes(member.id))
  const ready = !event?.recurring || series !== null
  const rule = draft.recurrence
  const ruleChanged = JSON.stringify(baseline.recurrence) !== JSON.stringify(draft.recurrence)
  const endDay = draft.allDay ? draft.endDate : dayOf(draft.endAt)
  const showEnd = opened.end || endDay !== (draft.allDay ? draft.startDate : dayOf(draft.startAt))
  const showRepeat = opened.repeat || !!rule
  const showLocation = opened.location || !!draft.location
  const showNotes = opened.notes || !!draft.notes

  const dirty = (step === 'edit' || step === 'scope-save' || step === 'warn-reset') && JSON.stringify(draft) !== JSON.stringify(baseline)
  const report = useRef(onDirtyChange)
  useEffect(() => { report.current = onDirtyChange })
  useEffect(() => { report.current(dirty) }, [dirty])
  useEffect(() => () => report.current(false), [])

  const reading = step === 'details' && !busy
  const reportReading = useRef(onReadingChange)
  useEffect(() => { reportReading.current = onReadingChange })
  useEffect(() => { reportReading.current(reading) }, [reading])
  useEffect(() => () => reportReading.current(false), [])

  // Focus moves into every newly shown step.
  useEffect(() => {
    const node = root.current
    const wanted = node?.querySelector<HTMLElement>('[data-autofocus]:not(:disabled)')
    ;(wanted ?? node?.querySelector<HTMLElement>('h2'))?.focus()
  }, [step])

  const cancelEdit = () => {
    if (isNew) { onClose(); return }
    setDraft(baseline)
    setErrors({})
    setOpened({})
    setStep('details')
  }
  const back = () => {
    if (step === 'edit') onLeave(cancelEdit)
    else if (step === 'scope-save' || step === 'warn-reset') setStep('edit')
    else if (step === 'scope-delete' || step === 'confirm-delete') setStep('details')
    else onClose()
  }
  const detail = (label: string, icon: React.ReactNode, children: React.ReactNode, className = '') =>
    <div className={`detail-row ${className}`.trim()}><span className="detail-icon" title={label}>{icon}<span className="sr-only">{label}: </span></span>
      <div>{children}</div></div>
  const actions = step === 'details' && event && <>
    <IconButton label="Delete" icon={<TrashIcon />} className="danger" disabled={!ready || busy}
      onClick={() => setStep(event.recurring ? 'scope-delete' : 'confirm-delete')} />
    <IconButton label="Edit" icon={<EditIcon />} className="primary" disabled={!ready} onClick={() => setStep('edit')} data-autofocus />
  </>

  return <div ref={root} className={`flow flow-${container}`}
    onKeyDown={container === 'panel' ? e => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      if (step === 'details' && onDismiss) onDismiss()
      else back()
    } : undefined}>
    <header className="flow-header">
      {container === 'panel' && <IconButton label="Back" icon={<BackIcon />} className="quiet" onClick={back} />}
      <div className="flow-title">
        <h2 id="appointment-title" tabIndex={-1} className={container === 'panel' && step === 'details' ? 'sr-only' : ''}>{heading}</h2>
        {container === 'panel' && startDay && <p>{shortDate(startDay)}</p>}
      </div>
      {container === 'panel' ? actions : <IconButton label="Close" icon={<CloseIcon />} className="quiet" onClick={onClose} />}
    </header>
    <div className="flow-body">
    {step === 'details' && event && <div className="appointment-details">
      {container === 'panel' && <h3 aria-hidden="true">{event.title}</h3>}
      {detail('Time', <ClockIcon />, <strong>{dateRangeLabel(event)}</strong>)}
      {event.recurring && detail('Repeat', <RepeatIcon />, repeatLabel(series?.recurrence ?? event.recurrence), 'repeat-note')}
      {detail('Participants', <UsersIcon />, <span className="detail-members">{participants.length
        ? participants.map(member => <MemberBadge key={member.id} member={member} showName />) : isGeneral(event) ? 'General' : 'Unknown participants'}</span>)}
      {event.location && detail('Location', <PinIcon />, event.location)}
      {event.notes && detail('Notes', <NoteIcon />, event.notes, 'detail-notes')}
      {failure && <p role="alert" className="error-message">{failure}</p>}
      {loadError && <p role="alert" className="error-message">{loadError}</p>}
      {container === 'dialog' && <div className="dialog-actions">{actions}</div>}
    </div>}

    {step === 'edit' && <form onSubmit={submit} noValidate>
      {failure && <p role="alert" className="error-message">{failure}</p>}
      <label className="field">Title
        <input data-autofocus maxLength={200} value={draft.title} onChange={e => patch({ title: e.target.value })} {...field('title')} />
        {fieldError('title')}</label>
      <div className="form-times">{draft.allDay ? <>
        <label className="field">Date<input type="date" value={draft.startDate ?? ''} onChange={e => setStartDate(e.target.value)} {...field('start')} />{fieldError('start')}</label>
        {showEnd && <label className="field">End date<input type="date" autoFocus={revealed === 'end'} value={draft.endDate ?? ''}
          onChange={e => { open('end'); patch({ endDate: e.target.value }) }} {...field('end')} />{fieldError('end')}</label>}</> : <>
        <label className="field">Date<input type="date" value={dayOf(draft.startAt)} onChange={e => setStart(e.target.value, timeOf(draft.startAt))} {...field('start')} />{fieldError('start')}</label>
        <label className="field">Start<input type="time" value={timeOf(draft.startAt)} onChange={e => setStart(dayOf(draft.startAt), e.target.value)} {...field('start')} /></label>
        <label className="field">End<input type="time" value={timeOf(draft.endAt)} onChange={e => patch({ endAt: `${dayOf(draft.endAt) || dayOf(draft.startAt)}T${e.target.value}` })} {...field('end')} />{!showEnd && fieldError('end')}</label>
        {showEnd && <label className="field">End date<input type="date" autoFocus={revealed === 'end'} value={dayOf(draft.endAt)}
          onChange={e => { open('end'); patch({ endAt: `${e.target.value}T${timeOf(draft.endAt)}` }) }} {...field('end')} />{fieldError('end')}</label>}</>}</div>
      <fieldset className="participant-choices" aria-describedby={isGeneral(draft) ? 'participants-hint' : undefined}>
        <legend>Who</legend>
        {members.map(member => {
          const chosen = draft.participantIds.includes(member.id)
          return <label key={member.id} className="member-pill">
            <input type="checkbox" checked={chosen}
              onChange={e => patch({ participantIds: e.target.checked ? [...draft.participantIds, member.id] : draft.participantIds.filter(id => id !== member.id) })} />
            <MemberBadge member={member} showName />{chosen && <CheckIcon size={16} />}</label>
        })}
        {isGeneral(draft) && <small id="participants-hint" className="field-hint">Nobody chosen: the appointment will be general.</small>}</fieldset>
      <div className="form-extras">
        <label className="check-label"><input type="checkbox" checked={draft.allDay} onChange={e => toggleAllDay(e.target.checked)} /> All day</label>
        <span className="extra-buttons">
          {!showEnd && <IconButton label="Add end date" icon={<EndDateIcon />} onClick={() => reveal('end')} />}
          {!showRepeat && <IconButton label="Add repeat" icon={<RepeatIcon />} onClick={() => reveal('repeat')} />}
          {!showLocation && <IconButton label="Add location" icon={<PinIcon />} onClick={() => reveal('location')} />}
          {!showNotes && <IconButton label="Add notes" icon={<NoteIcon />} onClick={() => reveal('notes')} />}
        </span>
      </div>
      {showRepeat && <label className="field">Repeat
        <select autoFocus={revealed === 'repeat'} value={rule?.frequency ?? ''} disabled={!ready} onChange={e => setFrequency(e.target.value)}>
          <option value="">Does not repeat</option><option value="DAILY">Daily</option><option value="WEEKLY">Weekly</option>
          <option value="MONTHLY">Monthly</option><option value="YEARLY">Yearly</option></select></label>}
      {rule && <>
        <label className="field">Every (number of {units[rule.frequency]}s)
          <input type="number" min={1} max={99} value={rule.interval || ''}
            onChange={e => patchRule({ interval: Number(e.target.value) })} {...field('interval')} />{fieldError('interval')}</label>
        {rule.frequency === 'WEEKLY' && <fieldset className="weekday-choices" aria-describedby={errors.weekdays ? 'error-weekdays' : undefined}>
          <legend>On days</legend>
          {weekdayNames.map(day => <label key={day} className="check-label">
            <input type="checkbox" checked={rule.weekdays.includes(day)}
              onChange={e => patchRule({ weekdays: e.target.checked ? [...rule.weekdays, day] : rule.weekdays.filter(item => item !== day) })} />
            <span aria-hidden="true">{day[0] + day.slice(1, 3).toLowerCase()}</span><span className="sr-only">{day[0] + day.slice(1).toLowerCase()}</span></label>)}
          {fieldError('weekdays')}</fieldset>}
        <label className="field">Ends
          <select value={rule.until !== null ? 'until' : rule.count !== null ? 'count' : 'never'}
            onChange={e => patchRule({ until: e.target.value === 'until' ? startDay : null, count: e.target.value === 'count' ? 5 : null })}>
            <option value="never">Never</option><option value="until">On date</option><option value="count">After a number of occurrences</option></select></label>
        {rule.until !== null && <label className="field">Last date
          <input type="date" value={rule.until} onChange={e => patchRule({ until: e.target.value })} {...field('until')} />{fieldError('until')}</label>}
        {rule.count !== null && <label className="field">Number of occurrences
          <input type="number" min={1} max={730} value={rule.count || ''}
            onChange={e => patchRule({ count: Number(e.target.value) })} {...field('count')} />{fieldError('count')}</label>}
      </>}
      {loadError && <p role="alert" className="error-message">{loadError}</p>}
      {showLocation && <label className="field">Location<input autoFocus={revealed === 'location'} maxLength={200} value={draft.location ?? ''}
        onChange={e => { open('location'); patch({ location: e.target.value }) }} /></label>}
      {showNotes && <label className="field">Notes<textarea autoFocus={revealed === 'notes'} maxLength={2000} value={draft.notes ?? ''}
        onChange={e => { open('notes'); patch({ notes: e.target.value }) }} /></label>}
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={cancelEdit}>Cancel</button>
        <button className="button button-primary" disabled={busy || !ready}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>}

    {step === 'scope-save' && <div>
      <p>This appointment repeats. Which appointments should the change apply to?</p>
      {ruleChanged && <p className="notice">Repeat settings apply to all occurrences only.</p>}
      <div className="dialog-actions">
        <button className="button button-secondary" onClick={() => setStep('edit')}>Cancel</button>
        <button className="button button-secondary" data-autofocus disabled={busy} onClick={() => chooseSave('this')}>This occurrence</button>
        <button className="button button-primary" disabled={busy} onClick={() => chooseSave('all')}>All occurrences</button>
      </div></div>}

    {step === 'warn-reset' && <div>
      <p role="alert" className="notice notice-warning">Changing the schedule of all occurrences resets individually changed or deleted occurrences of this series. Save anyway?</p>
      <div className="dialog-actions">
        <button className="button button-secondary" data-autofocus onClick={() => setStep('edit')}>Back to editing</button>
        <button className="button button-primary" disabled={busy} onClick={() => void persist('all')}>Save and reset</button>
      </div></div>}

    {step === 'scope-delete' && <div>
      <p>Delete only this occurrence of <strong>{event!.title}</strong>, or every occurrence?</p>
      <div className="dialog-actions">
        <button className="button button-secondary" data-autofocus onClick={() => setStep('details')}>Cancel</button>
        <button className="button button-danger" disabled={busy} onClick={() => void remove('this')}>Delete this occurrence</button>
        <button className="button button-danger" disabled={busy} onClick={() => void remove('all')}>Delete all occurrences</button>
      </div></div>}

    {step === 'confirm-delete' && <div>
      <p>Delete <strong>{event!.title}</strong>? This cannot be undone.</p>
      <div className="dialog-actions">
        <button className="button button-secondary" data-autofocus onClick={() => setStep('details')}>Cancel</button>
        <button className="button button-danger" disabled={busy} onClick={() => void remove(null)}>Delete appointment</button>
      </div></div>}

    {step === 'conflict' && <div>
      <p role="alert" className="error-message">This appointment was changed on another device after you opened it. Reload it to see the latest version.</p>
      {failure && <p role="alert" className="error-message">{failure}</p>}
      <div className="dialog-actions">
        <button className="button button-secondary" onClick={onClose}>Close</button>
        <button className="button button-primary" data-autofocus disabled={busy} onClick={() => void reloadAppointment()}>Reload appointment</button>
      </div></div>}
    </div>
  </div>
}
