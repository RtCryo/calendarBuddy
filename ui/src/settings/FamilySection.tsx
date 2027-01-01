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
import { useTexts } from '../i18n/language'
import type { Texts } from '../i18n/en'

export function FamilySection() {
  const t = useTexts()
  const { account } = useAccount()
  const reportFamily = useFamilyReport()
  const generalColor = account?.generalColor ?? GRAPHITE
  const [choosing, setChoosing] = useState(false)
  const [members, setMembers] = useState<Member[]>([])
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<keyof Texts['settings']['family']['errors'] | ''>('')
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
    if (!name.trim()) { setError('name'); return }
    setBusy(true)
    try {
      if (editing === 'new') await familyApi.create({ name: name.trim(), color })
      else if (editing) await familyApi.update(editing.id, { name: name.trim(), color })
      // Quiet, so the buttons stay and the closing dialog can return focus to them.
      setEditing(null)
      await reload(true)
    } catch { setError('save') }
    finally { setBusy(false) }
  }

  const askRemove = async (member: Member) => {
    setRemoving(member)
    setImpact(null)
    setError('')
    try { setImpact(await familyApi.impact(member.id)) }
    catch { setError('impact') }
  }

  const remove = async () => {
    if (!removing) return
    setBusy(true)
    try { await familyApi.remove(removing.id); await reload(true); setRemoving(null) }
    catch { setError('remove') }
    finally { setBusy(false) }
  }

  return <section className="surface settings-section" aria-labelledby="family-heading">
    <header><div><h2 id="family-heading" tabIndex={-1} data-focus-fallback>{t.settings.family.title}</h2><p>{t.settings.family.hint}</p></div>
      <IconButton label={t.settings.family.addMember} icon={<PlusIcon />} className="primary" disabled={loading || failed || members.length >= 20}
        onClick={() => openEditor('new')} /></header>
    {failed ? <div role="alert" className="notice notice-error">{t.settings.family.loadFailed}
      <button type="button" className="button button-secondary" onClick={() => void reload()}>{t.common.retry}</button></div>
      : loading ? <p role="status">{t.settings.family.loading}</p> : <>
        {members.length === 0 && <div className="section-empty"><h3>{t.settings.family.emptyTitle}</h3><p>{t.settings.family.empty}</p>
          <button type="button" className="button button-primary" onClick={() => openEditor('new')}>{t.settings.family.addFirst}</button></div>}
        <ul className="settings-rows">{members.map(member => <li key={member.id}>
          <span className={`row-badge member-${member.color}`} aria-hidden="true">{initials(member.name)}</span>
          <span className="row-text"><strong>{member.name}</strong><small>{t.settings.family.upcoming(counts[member.id] ?? 0)}</small></span>
          <IconButton label={t.settings.family.edit(member.name)} icon={<EditIcon />} className="quiet" onClick={() => openEditor(member)} />
          <IconButton label={t.settings.family.remove(member.name)} icon={<TrashIcon />} className="quiet danger-text" onClick={() => void askRemove(member)} />
        </li>)}
          {account && <li>
            <span className={`row-badge member-${generalColor}`} aria-hidden="true"><CalendarIcon size={16} /></span>
            <span className="row-text"><strong>{t.common.general}</strong><small>{t.settings.family.generalNote(colorName(generalColor, t))}</small></span>
            <IconButton label={t.settings.family.changeGeneral} icon={<EditIcon />} className="quiet" onClick={() => setChoosing(true)} />
          </li>}</ul>
        {!account && <SectionError message={t.settings.family.generalFailed} />}
      </>}

    {choosing && <GeneralColorDialog chosen={generalColor} members={members} onClose={() => setChoosing(false)} />}

    {editing && <Dialog labelledBy="member-dialog-title" onClose={() => setEditing(null)}>
      <div className="dialog-header"><h2 id="member-dialog-title">{editing === 'new' ? t.settings.family.addTitle : t.settings.family.edit(editing.name)}</h2>
        <IconButton label={t.common.close} icon={<CloseIcon />} className="quiet" onClick={() => setEditing(null)} /></div>
      <form onSubmit={event => void save(event)} noValidate>
        {error && <p role="alert" className="error-message">{t.settings.family.errors[error]}</p>}
        <label className="field">{t.settings.family.name}<input autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} required /></label>
        <ColorChoices choices={colors} chosen={color} onChoose={setColor} />
        <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setEditing(null)}>{t.common.cancel}</button>
          <button className="button button-primary" disabled={busy}>{t.common.save}</button></div></form></Dialog>}
    {removing && <Dialog labelledBy="remove-title" onClose={() => setRemoving(null)}>
      <h2 id="remove-title">{t.settings.family.removeTitle(removing.name)}</h2>{error && <p role="alert" className="error-message">{t.settings.family.errors[error]}</p>}{impact ? <p>{t.settings.family.impact(impact.deleteCount, impact.unlinkCount)}</p>
        : <p role="status">{t.settings.family.checking}</p>}
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setRemoving(null)}>{t.common.cancel}</button>
        <button type="button" className="button button-danger" disabled={!impact || busy} onClick={() => void remove()}>{t.settings.family.removeMember}</button></div></Dialog>}
  </section>
}
