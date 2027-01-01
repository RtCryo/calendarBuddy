import { createElement, useEffect, useRef, useState } from 'react'
import { PinIcon } from '../components/Icons'
import { dateParts } from '../calendar/dates'
import { degrees, icons, todayText } from './parts'
import { condition, temperaturesOn, type Forecast } from './openMeteo'
import { PlaceDialog } from './PlaceDialog'
import type { WeatherPlace } from '../api/calendar'
import { useTexts } from '../i18n/language'

/**
 * The time and weather over the whole window. A press anywhere shows the calendar again; it reaches
 * nothing beneath, because the screen is what was pressed.
 */
export function IdleScreen({ now, place, forecast, settled, onHide }: {
  now: string; place: WeatherPlace | null; forecast: Forecast | null; settled: boolean; onHide: () => void
}) {
  const t = useTexts()
  const show = useRef<HTMLButtonElement>(null)
  const [choosing, setChoosing] = useState(false)
  // The focus outline would frame the time on a board nobody has touched yet, so it waits for the Tab key.
  const [tabbed, setTabbed] = useState(false)
  useEffect(() => { show.current?.focus() }, [])
  // Escape also when the focus has left the screen for the page itself.
  const hide = useRef(onHide)
  useEffect(() => { hide.current = onHide })
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && event.target === document.body) hide.current() }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  const current = forecast && condition(forecast.current.weather_code)
  const temperature = forecast ? degrees(forecast.current.temperature_2m) : ''
  const range = forecast ? todayText(temperaturesOn(forecast, now.slice(0, 10)), t) : ''
  return <>
    <div className="idle-screen" role="region" aria-label={t.weather.timeAndWeather}
      data-tabbed={tabbed || undefined}
      onClick={event => { if (!(event.target as HTMLElement).closest('a,button:not(.idle-show)')) onHide() }}
      onKeyDown={event => {
        if (event.key === 'Tab') setTabbed(true)
        if (event.key === 'Escape' || (event.key === 'Enter' && event.target === event.currentTarget)) { event.stopPropagation(); onHide() }
      }}>
      <button ref={show} type="button" className="idle-show">
        <span className="idle-time">{now.slice(11, 16)}</span>
        <span className="sr-only">, {t.weather.showCalendar}</span>
      </button>
      <p className="idle-date">{t.dates.withoutYear(dateParts(now.slice(0, 10)))}</p>
      {forecast && <p className="idle-weather">
        {current && createElement(icons[current.icon], { size: 32 })}
        {temperature && <strong>{temperature}<span className="sr-only"> {t.weather.celsius}</span></strong>}
        {current && <span>{t.weather.conditions[current.key]}</span>}
        {range && <span>{range}</span>}
      </p>}
      {!place ? <><p>{t.weather.noPlace}</p>
        <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>{t.weather.choosePlace}</button></>
        : !forecast && <p role="status">{settled ? t.weather.unavailable : t.weather.loading}</p>}
      {place && <p className="idle-credit">{forecast && <span><PinIcon size={14} />{place.name}</span>}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">{t.weather.credit}</a></p>}
    </div>
    {/* Beside the screen, so that presses in the dialog never hide it. */}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </>
}
