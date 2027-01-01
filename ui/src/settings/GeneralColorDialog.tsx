import { useState } from 'react'
import { accountApi, generalColors, type Member } from '../api/calendar'
import { useAccount } from '../account/context'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CloseIcon } from '../components/Icons'
import { ColorChoices } from './ColorChoices'
import { useTexts } from '../i18n/language'

/** Chooses the color all general appointments share. Colors of members stay available and name them. */
export function GeneralColorDialog({ chosen, members, onClose }: { chosen: string; members: Member[]; onClose: () => void }) {
  const t = useTexts()
  const { setAccount } = useAccount()
  const [color, setColor] = useState(chosen)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const usedBy = (choice: string) => {
    const names = members.filter(member => member.color === choice).map(member => member.name)
    return names.length ? t.settings.usedByMembers(names) : ''
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setFailed(false)
    try {
      setAccount(await accountApi.setGeneralColor(color))
      onClose()
    } catch { setFailed(true); setBusy(false) }
  }

  return <Dialog labelledBy="general-color-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="general-color-title">{t.settings.family.generalTitle}</h2>
      <IconButton label={t.common.close} icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form onSubmit={event => void save(event)}>
      {failed && <p role="alert" className="error-message">{t.settings.colorFailed}</p>}
      <ColorChoices choices={generalColors} chosen={color} onChoose={setColor} note={usedBy} focused={chosen} />
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={onClose}>{t.common.cancel}</button>
        <button className="button button-primary" disabled={busy}>{t.common.save}</button></div>
    </form>
  </Dialog>
}
