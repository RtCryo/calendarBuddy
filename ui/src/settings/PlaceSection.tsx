import { useState } from 'react'
import { accountApi } from '../api/calendar'
import { useAccount } from '../account/context'
import { IconButton } from '../components/IconButton'
import { ClockIcon, EditIcon, PinIcon, TrashIcon } from '../components/Icons'
import { PlaceDialog } from '../weather/PlaceDialog'
import { SectionError } from './SectionError'

export function PlaceSection() {
  const { account, setAccount } = useAccount()
  const [choosing, setChoosing] = useState(false)
  const [error, setError] = useState('')
  const place = account?.weatherPlace ?? null

  const remove = async () => {
    setError('')
    try { setAccount(await accountApi.clearWeatherPlace()) }
    catch { setError('The place could not be removed. Try again.') }
  }

  return <section className="surface settings-section" aria-labelledby="place-heading">
    <header><div><h2 id="place-heading" tabIndex={-1}>Place and time</h2><p>Used for the weather and all times.</p></div></header>
    {!account ? <SectionError message="The place and time zone could not be loaded." />
      : <ul className="settings-rows">
        <li><span className="row-icon"><PinIcon /></span>
          <span className="row-text"><strong>{place ? place.name : 'No weather place'}</strong><small>Weather place</small></span>
          {place ? <>
            <IconButton label="Change weather place" icon={<EditIcon />} className="quiet" onClick={() => setChoosing(true)} />
            <IconButton label="Remove weather place" icon={<TrashIcon />} className="quiet danger-text" onClick={() => void remove()} />
          </> : <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>Choose a place</button>}</li>
        <li><span className="row-icon"><ClockIcon /></span>
          <span className="row-text"><strong>{account.timeZone}</strong><small>Time zone</small></span></li>
      </ul>}
    {error && <p role="alert" className="error-message">{error}</p>}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </section>
}
