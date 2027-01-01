import { createElement, useState } from 'react'
import { PinIcon } from '../components/Icons'
import { dateParts, weekdayShort } from '../calendar/dates'
import { condition, temperatureBars, temperaturesOn, type Condition, type Forecast } from './openMeteo'
import { PlaceDialog } from './PlaceDialog'
import { degrees, icons, todayText } from './parts'
import { useForecast } from './useForecast'
import { useTexts } from '../i18n/language'

const tones: Record<Condition, 'sun' | 'rain' | 'cloud'> = {
  sun: 'sun', partly: 'sun', cloud: 'cloud', fog: 'cloud', drizzle: 'rain', rain: 'rain', snow: 'rain', storm: 'rain',
}

function Sky({ code }: { code: number }) {
  const t = useTexts()
  const known = condition(code)
  if (!known) return <span className="sky" />
  const Icon = icons[known.icon]
  const text = t.weather.conditions[known.key]
  return <span className={`sky sky-${tones[known.icon]}`} title={text}><Icon /><span className="sr-only">{text}</span></span>
}

function Outlook({ forecast, now }: { forecast: Forecast; now: string }) {
  const t = useTexts()
  const hours = forecast.hourly.time.map((time, index) => ({ time, index }))
    .filter(hour => hour.time > now && Number(hour.time.slice(11, 13)) % 2 === 0).slice(0, 5)
  const days = forecast.daily.time.map((time, index) => ({ time, index })).filter(day => day.time > now.slice(0, 10)).slice(0, 3)
  const temperatures = days.map(day => temperaturesOn(forecast, day.time))
  const bars = temperatureBars(temperatures)
  return <>
    <ul className="weather-hours" aria-label={t.weather.comingHours}>{hours.map(({ time, index }) => <li key={time}>
      <span>{time.slice(11, 16)}</span><Sky code={forecast.hourly.weather_code[index]} />
      <strong>{degrees(forecast.hourly.temperature_2m[index])}</strong></li>)}</ul>
    <ul className="weather-days" aria-label={t.weather.nextDays}>{days.map(({ time, index }, position) => {
      const { lowest, highest } = temperatures[position]
      const bar = bars[position]
      return <li key={time}>
        <span aria-hidden="true">{weekdayShort(time, t)}</span><span className="sr-only">{t.dates.weekdays[dateParts(time).weekday]}</span>
        <Sky code={forecast.daily.weather_code[index]} />
        <span className="temp-low">{lowest !== undefined && <><span className="sr-only">{t.weather.lowest} </span>{degrees(lowest)}</>}</span>
        <span className="temp-bar" aria-hidden="true">{bar && <span style={{ left: `min(${bar.start}%, 100% - 6px)`, width: `${bar.end - bar.start}%` }} />}</span>
        <strong className="temp-high">{highest !== undefined && <><span className="sr-only">{t.weather.highest} </span>{degrees(highest)}</>}</strong>
      </li>
    })}</ul>
  </>
}

/** The condition and temperature on the card; the condition is written out, so its icon is decoration. */
function CurrentWeather({ current }: { current: Forecast['current'] }) {
  const t = useTexts()
  const known = condition(current.weather_code)
  const temperature = degrees(current.temperature_2m)
  return <div className="card-weather">
    <div className="card-temperature">{known && createElement(icons[known.icon], { size: 36 })}
      {temperature && <strong>{temperature}<span className="sr-only"> {t.weather.celsius}</span></strong>}</div>
    {known && <span>{t.weather.conditions[known.key]}</span>}
  </div>
}

/** Takes the place of a closed day: the time, and the weather of the family's place. */
export function ClosedDay({ now }: { now: string }) {
  const t = useTexts()
  const { place, forecast, settled } = useForecast(now)
  const [choosing, setChoosing] = useState(false)
  const today = forecast ? todayText(temperaturesOn(forecast, now.slice(0, 10)), t) : ''
  return <div className="closed-day panel-scroll">
    <div className="weather-card">
      <div className="card-top">
        <div><h2 className="clock" tabIndex={-1} data-panel-heading>{now.slice(11, 16)}</h2>
          <p className="clock-date">{t.dates.withoutYear(dateParts(now.slice(0, 10)))}</p></div>
        {forecast && <CurrentWeather current={forecast.current} />}
      </div>
      {place && forecast && <div className="card-foot">
        <span className="card-place"><PinIcon size={16} />{place.name}</span>
        {today && <span>{today}</span>}
      </div>}
    </div>
    {!place ? <div className="weather-none"><p>{t.weather.noPlace}</p>
      <button type="button" className="button button-secondary" onClick={() => setChoosing(true)}>{t.weather.choosePlace}</button></div>
      : forecast ? <Outlook forecast={forecast} now={now} />
        : <p role="status">{settled ? t.weather.unavailable : t.weather.loading}</p>}
    {place && <p className="weather-credit"><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">{t.weather.credit}</a></p>}
    {choosing && <PlaceDialog onClose={() => setChoosing(false)} />}
  </div>
}
