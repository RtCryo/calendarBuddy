import { createElement, useEffect, useState } from 'react'
import { useAccount } from '../account/context'
import { CloudIcon, FogIcon, PartlyCloudyIcon, PinIcon, RainIcon, SnowIcon, StormIcon, SunIcon } from '../components/Icons'
import { display, fullDate, getAccountZone } from '../calendar/dates'
import { cachedForecast, condition, loadForecast, temperatureBars, temperaturesOn, type Condition, type Forecast, type Temperatures } from './openMeteo'
import { PlaceDialog } from './PlaceDialog'

const icons: Record<Condition, typeof SunIcon> = {
  sun: SunIcon, partly: PartlyCloudyIcon, cloud: CloudIcon, fog: FogIcon, drizzle: RainIcon, rain: RainIcon, snow: SnowIcon, storm: StormIcon,
}

const tones: Record<Condition, 'sun' | 'rain' | 'cloud'> = {
  sun: 'sun', partly: 'sun', cloud: 'cloud', fog: 'cloud', drizzle: 'rain', rain: 'rain', snow: 'rain', storm: 'rain',
}

function Sky({ code }: { code: number }) {
  const known = condition(code)
  if (!known) return <span className="sky" />
  const Icon = icons[known.icon]
  return <span className={`sky sky-${tones[known.icon]}`} title={known.text}><Icon /><span className="sr-only">{known.text}</span></span>
}

const degrees = (value: number | undefined) => value === undefined || !Number.isFinite(value) ? '' : `${Math.round(value)}°`

const todayText = ({ lowest, highest }: Temperatures) =>
  lowest !== undefined && highest !== undefined ? `${degrees(lowest)} to ${degrees(highest)} today`
    : lowest !== undefined ? `Lowest ${degrees(lowest)} today`
      : highest !== undefined ? `Highest ${degrees(highest)} today` : ''

function Outlook({ forecast, now }: { forecast: Forecast; now: string }) {
  const hours = forecast.hourly.time.map((time, index) => ({ time, index }))
    .filter(hour => hour.time > now && Number(hour.time.slice(11, 13)) % 2 === 0).slice(0, 5)
  const days = forecast.daily.time.map((time, index) => ({ time, index })).filter(day => day.time > now.slice(0, 10)).slice(0, 3)
  const temperatures = days.map(day => temperaturesOn(forecast, day.time))
  const bars = temperatureBars(temperatures)
  return <>
    <ul className="weather-hours" aria-label="Coming hours">{hours.map(({ time, index }) => <li key={time}>
      <span>{time.slice(11, 16)}</span><Sky code={forecast.hourly.weather_code[index]} />
      <strong>{degrees(forecast.hourly.temperature_2m[index])}</strong></li>)}</ul>
    <ul className="weather-days" aria-label="Next three days">{days.map(({ time, index }, position) => {
      const { lowest, highest } = temperatures[position]
      const bar = bars[position]
      return <li key={time}>
        <span aria-hidden="true">{display(time, { weekday: 'short' })}</span><span className="sr-only">{display(time, { weekday: 'long' })}</span>
        <Sky code={forecast.daily.weather_code[index]} />
        <span className="temp-low">{lowest !== undefined && <><span className="sr-only">lowest </span>{degrees(lowest)}</>}</span>
        <span className="temp-bar" aria-hidden="true">{bar && <span style={{ left: `min(${bar.start}%, 100% - 6px)`, width: `${bar.end - bar.start}%` }} />}</span>
        <strong className="temp-high">{highest !== undefined && <><span className="sr-only">highest </span>{degrees(highest)}</>}</strong>
      </li>
    })}</ul>
  </>
}

/** The condition and temperature on the card; the condition is written out, so its icon is decoration. */
function CurrentWeather({ current }: { current: Forecast['current'] }) {
  const known = condition(current.weather_code)
  const temperature = degrees(current.temperature_2m)
  return <div className="card-weather">
    <div className="card-temperature">{known && createElement(icons[known.icon], { size: 36 })}
      {temperature && <strong>{temperature}<span className="sr-only"> Celsius</span></strong>}</div>
    {known && <span>{known.text}</span>}
  </div>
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
  const forecast = current ? current.forecast : place && cachedForecast(place, getAccountZone())
  const today = forecast ? todayText(temperaturesOn(forecast, now.slice(0, 10))) : ''
  return <div className="closed-day panel-scroll">
    <div className="weather-card">
      <div className="card-top">
        <div><h2 className="clock" tabIndex={-1} data-panel-heading>{now.slice(11, 16)}</h2>
          <p className="clock-date">{fullDate(now.slice(0, 10)).replace(/ \d{4}$/, '')}</p></div>
        {forecast && <CurrentWeather current={forecast.current} />}
      </div>
      {place && forecast && <div className="card-foot">
        <span className="card-place"><PinIcon size={16} />{place.name}</span>
        {today && <span>{today}</span>}
      </div>}
    </div>
    {!place ? <div className="weather-none"><p>Choose a place to see its weather.</p>
      <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>Choose a place</button></div>
      : forecast ? <Outlook forecast={forecast} now={now} />
        : <p role="status">{current ? 'The weather is not available.' : 'Loading the weather…'}</p>}
    {place && <p className="weather-credit"><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo.com</a></p>}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </div>
}
