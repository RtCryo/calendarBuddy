import { useState } from 'react'
import { accountApi, generalColors, type Member } from '../api/calendar'
import { useAccount } from '../account/context'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CloseIcon } from '../components/Icons'
import { ColorChoices } from './ColorChoices'

/** Chooses the color all general appointments share. Colors of members stay available and name them. */
export function GeneralColorDialog({ chosen, members, onClose }: { chosen: string; members: Member[]; onClose: () => void }) {
  const { setAccount } = useAccount()
  const [color, setColor] = useState(chosen)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const usedBy = (choice: string) => {
    const names = members.filter(member => member.color === choice).map(member => member.name)
    return names.length ? `Used by ${names.join(', ')}` : ''
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      setAccount(await accountApi.setGeneralColor(color))
      onClose()
    } catch { setError('The color could not be saved. Try again.'); setBusy(false) }
  }

  return <Dialog labelledBy="general-color-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="general-color-title">Color for general appointments</h2>
      <IconButton label="Close" icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form onSubmit={event => void save(event)}>
      {error && <p role="alert" className="error-message">{error}</p>}
      <ColorChoices choices={generalColors} chosen={color} onChoose={setColor} note={usedBy} focused={chosen} />
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button className="button button-primary" disabled={busy}>Save</button></div>
    </form>
  </Dialog>
}
