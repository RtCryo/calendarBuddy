import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useAccount } from '../account/context'
import { useFamilyReport } from '../messages/context'
import { calendarApi, colors, familyApi, GRAPHITE, type Member, type RemovalImpact } from '../api/calendar'
import { add, initials, today } from '../calendar/dates'
import { colorName } from '../calendar/dayColors'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CalendarIcon, CloseIcon, EditIcon, PlusIcon, TrashIcon } from '../components/Icons'
import { useDataChanged } from '../voice/changes'
import { ColorChoices } from './ColorChoices'
import { GeneralColorDialog } from './GeneralColorDialog'
import { SectionError } from './SectionError'

export function FamilySection() {
  const { account } = useAccount()
  const reportFamily = useFamilyReport()
  const generalColor = account?.generalColor ?? GRAPHITE
  const [choosing, setChoosing] = useState(false)
  const [members, setMembers] = useState<Member[]>([])
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState<Member | 'new' | null>(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState<string>('indigo')
  const [removing, setRemoving] = useState<Member | null>(null)
  const [impact, setImpact] = useState<RemovalImpact | null>(null)
  const [busy, setBusy] = useState(false)

  const issued = useRef(0)
  const applied = useRef(0)

  /** A quiet reload that fails leaves the list as it is. */
  const reload = useCallback(async (quiet = false) => {
    const ticket = ++issued.current
    if (!quiet) { setLoading(true); setFailed(false) }
    try {
      const next = await familyApi.list()
      const from = today()
      const events = await calendarApi.range(from, add(from, 99))
      if (ticket < applied.current) return
      applied.current = ticket
      setMembers(next)
      reportFamily(next.length > 0)
      setCounts(Object.fromEntries(next.map(member => [member.id,
        events.filter(event => event.participantIds.includes(member.id)).length])))
      setFailed(false)
      setLoading(false)
      // A removal question about a member who is gone has nothing left to ask.
      setRemoving(current => current && next.some(member => member.id === current.id) ? current : null)
    } catch {
      if (quiet || ticket < applied.current) return
      setFailed(true)
      setLoading(false)
    }
  }, [reportFamily])

  useEffect(() => { void Promise.resolve().then(() => reload()) }, [reload])
  useDataChanged(() => {
    void reload(true)
    // An open removal question shows the current effect, or closes when the member is gone.
    if (removing) familyApi.impact(removing.id).then(setImpact).catch(error => {
      if (axios.isAxiosError(error) && error.response?.status === 404) setRemoving(null)
    })
  })

  const openEditor = (member: Member | 'new') => {
    setEditing(member)
    setName(member === 'new' ? '' : member.name)
    setColor(member === 'new' ? 'indigo' : member.color)
    setError('')
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) { setError('Enter a name.'); return }
    setBusy(true)
    try {
      if (editing === 'new') await familyApi.create({ name: name.trim(), color })
      else if (editing) await familyApi.update(editing.id, { name: name.trim(), color })
      // Quiet, so the buttons stay and the closing dialog can return focus to them.
      setEditing(null)
      await reload(true)
    } catch { setError('Member could not be saved. Check the name and try again.') }
    finally { setBusy(false) }
  }

  const askRemove = async (member: Member) => {
    setRemoving(member)
    setImpact(null)
    setError('')
    try { setImpact(await familyApi.impact(member.id)) }
    catch { setError('Removal impact could not be loaded.') }
  }

  const remove = async () => {
    if (!removing) return
    setBusy(true)
    try { await familyApi.remove(removing.id); await reload(true); setRemoving(null) }
    catch { setError('Member could not be removed.') }
    finally { setBusy(false) }
  }

  return <section className="surface settings-section" aria-labelledby="family-heading">
    <header><div><h2 id="family-heading" tabIndex={-1} data-focus-fallback>Family</h2><p>Everyone gets a color in the calendar.</p></div>
      <IconButton label="Add member" icon={<PlusIcon />} className="primary" disabled={loading || failed || members.length >= 20}
        onClick={() => openEditor('new')} /></header>
    {failed ? <div role="alert" className="notice notice-error">Family members could not be loaded.
      <button type="button" className="button button-secondary" onClick={() => void reload()}>Retry</button></div>
      : loading ? <p role="status">Loading family members…</p> : <>
        {members.length === 0 && <div className="section-empty"><h3>Your family starts here</h3><p>Members let you assign appointments to a person.</p>
          <button type="button" className="button button-primary" onClick={() => openEditor('new')}>Add your first member</button></div>}
        <ul className="settings-rows">{members.map(member => <li key={member.id}>
          <span className={`row-badge member-${member.color}`} aria-hidden="true">{initials(member.name)}</span>
          <span className="row-text"><strong>{member.name}</strong><small>{counts[member.id] ?? 0} upcoming</small></span>
          <IconButton label={`Edit ${member.name}`} icon={<EditIcon />} className="quiet" onClick={() => openEditor(member)} />
          <IconButton label={`Remove ${member.name}`} icon={<TrashIcon />} className="quiet danger-text" onClick={() => void askRemove(member)} />
        </li>)}
          {account && <li>
            <span className={`row-badge member-${generalColor}`} aria-hidden="true"><CalendarIcon size={16} /></span>
            <span className="row-text"><strong>General</strong><small>Without participants, {colorName(generalColor).toLowerCase()}</small></span>
            <IconButton label="Change color for general appointments" icon={<EditIcon />} className="quiet" onClick={() => setChoosing(true)} />
          </li>}</ul>
        {!account && <SectionError message="The color of general appointments could not be loaded." />}
      </>}

    {choosing && <GeneralColorDialog chosen={generalColor} members={members} onClose={() => setChoosing(false)} />}

    {editing && <Dialog labelledBy="member-dialog-title" onClose={() => setEditing(null)}>
      <div className="dialog-header"><h2 id="member-dialog-title">{editing === 'new' ? 'Add family member' : `Edit ${editing.name}`}</h2>
        <IconButton label="Close" icon={<CloseIcon />} className="quiet" onClick={() => setEditing(null)} /></div>
      <form onSubmit={event => void save(event)} noValidate>
        {error && <p role="alert" className="error-message">{error}</p>}
        <label className="field">Name<input autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} required /></label>
        <ColorChoices choices={colors} chosen={color} onChoose={setColor} />
        <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setEditing(null)}>Cancel</button>
          <button className="button button-primary" disabled={busy}>Save</button></div></form></Dialog>}
    {removing && <Dialog labelledBy="remove-title" onClose={() => setRemoving(null)}>
      <h2 id="remove-title">Remove {removing.name}?</h2>{error && <p role="alert" className="error-message">{error}</p>}{impact ? <p>{impact.deleteCount} appointments will be deleted and {impact.unlinkCount} shared appointments will be unlinked.</p>
        : <p role="status">Checking appointments…</p>}
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setRemoving(null)}>Cancel</button>
        <button type="button" className="button button-danger" disabled={!impact || busy} onClick={() => void remove()}>Remove member</button></div></Dialog>}
  </section>
}
