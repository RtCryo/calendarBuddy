import { useEffect, useState } from 'react'
import { useAccount } from '../account/context'
import { CloudIcon, FogIcon, PartlyCloudyIcon, RainIcon, SnowIcon, StormIcon, SunIcon } from '../components/Icons'
import { display, fullDate, getAccountZone } from '../calendar/dates'
import { condition, loadForecast, type Condition, type Forecast } from './openMeteo'
import { PlaceDialog } from './PlaceDialog'

const icons: Record<Condition, typeof SunIcon> = {
  sun: SunIcon, partly: PartlyCloudyIcon, cloud: CloudIcon, fog: FogIcon, drizzle: RainIcon, rain: RainIcon, snow: SnowIcon, storm: StormIcon,
}

function Sky({ code, size }: { code: number; size?: number }) {
  const known = condition(code)
  if (!known) return <span className="sky" />
  const Icon = icons[known.icon]
  return <span className="sky" title={known.text}><Icon size={size} /><span className="sr-only">{known.text}</span></span>
}

const degrees = (value: number) => `${Math.round(value)}°`

function Outlook({ forecast, now }: { forecast: Forecast; now: string }) {
  const hours = forecast.hourly.time.map((time, index) => ({ time, index }))
    .filter(hour => hour.time > now && Number(hour.time.slice(11, 13)) % 2 === 0).slice(0, 5)
  const days = forecast.daily.time.map((time, index) => ({ time, index })).filter(day => day.time > now.slice(0, 10)).slice(0, 3)
  return <>
    <ul className="weather-hours" aria-label="Coming hours">{hours.map(({ time, index }) => <li key={time}>
      <span>{time.slice(11, 16)}</span><Sky code={forecast.hourly.weather_code[index]} />
      <strong>{degrees(forecast.hourly.temperature_2m[index])}</strong></li>)}</ul>
    <ul className="weather-days" aria-label="Next three days">{days.map(({ time, index }) => <li key={time}>
      <span aria-hidden="true">{display(time, { weekday: 'short' })}</span><span className="sr-only">{display(time, { weekday: 'long' })}</span>
      <Sky code={forecast.daily.weather_code[index]} />
      <span><span className="sr-only">highest </span><strong>{degrees(forecast.daily.temperature_2m_max[index])}</strong>
        {' '}<span className="sr-only">lowest </span>{degrees(forecast.daily.temperature_2m_min[index])}</span></li>)}</ul>
  </>
}

/** Takes the place of a closed day: the time, and the weather of the family's place. */
export function ClosedDay({ now }: { now: string }) {
  const place = useAccount().account?.weatherPlace ?? null
  const [loaded, setLoaded] = useState<{ place: object; forecast: Forecast | null } | null>(null)
  const [choosing, setChoosing] = useState(false)

  // Runs every minute; the module itself asks the service at most every 30 minutes.
  useEffect(() => {
    if (!place) return
    let live = true
    void loadForecast(place, getAccountZone()).then(forecast => { if (live) setLoaded({ place, forecast }) })
    return () => { live = false }
  }, [place, now])

  const current = place && loaded?.place === place ? loaded : null
  const forecast = current?.forecast
  const sky = forecast ? condition(forecast.current.weather_code) : null
  return <div className="closed-day panel-scroll">
    <h2 className="clock" tabIndex={-1} data-panel-heading>{now.slice(11, 16)}</h2>
    <p className="clock-date">{fullDate(now.slice(0, 10)).replace(/ \d{4}$/, '')}</p>
    {!place ? <div className="weather-none"><p>Choose a place to see its weather.</p>
      <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>Choose a place</button></div>
      : !current ? <p role="status">Loading the weather…</p>
        : !forecast ? <p role="status">The weather is not available.</p>
          : <>
            <div className="weather-now"><Sky code={forecast.current.weather_code} size={44} />
              <div><strong>{degrees(forecast.current.temperature_2m)}<span className="sr-only"> Celsius</span></strong>
                <span>{[sky?.text, place.name].filter(Boolean).join(', ')}</span></div></div>
            <Outlook forecast={forecast} now={now} />
          </>}
    {place && <p className="weather-credit"><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo.com</a></p>}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </div>
}
