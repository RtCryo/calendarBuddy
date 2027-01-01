import { useState } from 'react'
import { accountApi } from '../api/calendar'
import { useAccount } from '../account/context'
import { IconButton } from '../components/IconButton'
import { ClockIcon, EditIcon, PinIcon, TrashIcon } from '../components/Icons'
import { PlaceDialog } from '../weather/PlaceDialog'
import { SectionError } from './SectionError'
import { useTexts } from '../i18n/language'

export function PlaceSection() {
  const t = useTexts()
  const { account, setAccount } = useAccount()
  const [choosing, setChoosing] = useState(false)
  const [failed, setFailed] = useState(false)
  const place = account?.weatherPlace ?? null

  const remove = async () => {
    setFailed(false)
    try { setAccount(await accountApi.clearWeatherPlace()) }
    catch { setFailed(true) }
  }

  return <section className="surface settings-section" aria-labelledby="place-heading">
    <header><div><h2 id="place-heading" tabIndex={-1}>{t.settings.place.title}</h2><p>{t.settings.place.hint}</p></div></header>
    {!account ? <SectionError message={t.settings.place.loadFailed} />
      : <ul className="settings-rows">
        <li><span className="row-icon"><PinIcon /></span>
          <span className="row-text"><strong>{place ? place.name : t.settings.place.none}</strong><small>{t.settings.place.label}</small></span>
          {place ? <>
            <IconButton label={t.settings.place.change} icon={<EditIcon />} className="quiet" onClick={() => setChoosing(true)} />
            <IconButton label={t.settings.place.remove} icon={<TrashIcon />} className="quiet danger-text" onClick={() => void remove()} />
          </> : <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>{t.weather.choosePlace}</button>}</li>
        <li><span className="row-icon"><ClockIcon /></span>
          <span className="row-text"><strong>{account.timeZone}</strong><small>{t.settings.place.timeZone}</small></span></li>
      </ul>}
    {failed && <p role="alert" className="error-message">{t.settings.place.removeFailed}</p>}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </section>
}
