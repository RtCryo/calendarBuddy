import { useState } from 'react'
import { accountApi } from '../api/calendar'
import { useAccount } from '../account/context'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CloseIcon, PinIcon, SearchIcon } from '../components/Icons'
import { searchPlaces, type PlaceResult } from './openMeteo'
import { useLanguage, useTexts } from '../i18n/language'

/** Searches a town by name, only when the user submits, and stores the picked one for the family. */
export function PlaceDialog({ onClose }: { onClose: () => void }) {
  const t = useTexts()
  const language = useLanguage()
  const { setAccount } = useAccount()
  const [name, setName] = useState('')
  const [results, setResults] = useState<PlaceResult[] | null>(null)
  const [error, setError] = useState<'searchFailed' | 'placeFailed' | ''>('')
  const [busy, setBusy] = useState(false)

  const search = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError('')
    try { setResults(await searchPlaces(name.trim(), language)) }
    catch { setResults(null); setError('searchFailed') }
    finally { setBusy(false) }
  }

  const pick = async (place: PlaceResult) => {
    setBusy(true)
    setError('')
    try {
      const label = [place.name, place.country].filter(Boolean).join(', ').slice(0, 200)
      setAccount(await accountApi.setWeatherPlace({ name: label, latitude: place.latitude, longitude: place.longitude }))
      onClose()
    } catch { setError('placeFailed'); setBusy(false) }
  }

  return <Dialog labelledBy="place-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="place-title">{t.weather.placeTitle}</h2>
      <IconButton label={t.common.close} icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form className="place-search" onSubmit={event => void search(event)} noValidate>
      <label className="field">{t.weather.town}<input autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label>
      <button className="icon-button primary" aria-label={t.weather.search} title={t.weather.search} disabled={busy}><SearchIcon /></button>
    </form>
    {error && <p role="alert" className="error-message">{t.weather[error]}</p>}
    {results && (results.length === 0 ? <p role="status">{t.weather.nothingFound}</p>
      : <ul className="place-results">{results.map(place => <li key={place.id}>
        <button type="button" disabled={busy} onClick={() => void pick(place)}><PinIcon />
          <span><strong>{place.name}</strong> <small>{[place.admin1, place.country].filter(Boolean).join(', ')}</small></span></button></li>)}</ul>)}
  </Dialog>
}
