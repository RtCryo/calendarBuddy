import { useState } from 'react'
import { accountApi } from '../api/calendar'
import { useAccount } from '../account/context'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CloseIcon, PinIcon, SearchIcon } from '../components/Icons'
import { searchPlaces, type PlaceResult } from './openMeteo'

/** Searches a town by name, only when the user submits, and stores the picked one for the family. */
export function PlaceDialog({ onClose }: { onClose: () => void }) {
  const { setAccount } = useAccount()
  const [name, setName] = useState('')
  const [results, setResults] = useState<PlaceResult[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const search = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError('')
    try { setResults(await searchPlaces(name.trim())) }
    catch { setResults(null); setError('The place search is not available. Try again.') }
    finally { setBusy(false) }
  }

  const pick = async (place: PlaceResult) => {
    setBusy(true)
    setError('')
    try {
      const label = [place.name, place.country].filter(Boolean).join(', ').slice(0, 200)
      setAccount(await accountApi.setWeatherPlace({ name: label, latitude: place.latitude, longitude: place.longitude }))
      onClose()
    } catch { setError('The place could not be saved. Try again.'); setBusy(false) }
  }

  return <Dialog labelledBy="place-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="place-title">Weather place</h2>
      <IconButton label="Close" icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form className="place-search" onSubmit={event => void search(event)} noValidate>
      <label className="field">Town or city<input autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label>
      <button className="icon-button primary" aria-label="Search" title="Search" disabled={busy}><SearchIcon /></button>
    </form>
    {error && <p role="alert" className="error-message">{error}</p>}
    {results && (results.length === 0 ? <p role="status">No place was found.</p>
      : <ul className="place-results">{results.map(place => <li key={place.id}>
        <button type="button" disabled={busy} onClick={() => void pick(place)}><PinIcon />
          <span><strong>{place.name}</strong> <small>{[place.admin1, place.country].filter(Boolean).join(', ')}</small></span></button></li>)}</ul>)}
  </Dialog>
}
