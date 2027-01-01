import { createElement } from 'react'
import { condition, type Forecast } from './openMeteo'
import { degrees, icons } from './parts'
import { useTexts } from '../i18n/language'

/** Weather and time at the top of the calendar of smaller windows; opens them over the whole window. */
export function NowButton({ time, forecast, onClick }: { time: string; forecast: Forecast | null; onClick: () => void }) {
  const t = useTexts()
  const known = forecast ? condition(forecast.current.weather_code) : null
  const temperature = forecast ? degrees(forecast.current.temperature_2m) : ''
  const label = [time, temperature && `${temperature} ${t.weather.celsius}`, known && t.weather.conditions[known.key], t.weather.showTimeAndWeather]
    .filter(Boolean).join(', ')
  return <button type="button" className="now-button" aria-label={label} onClick={onClick}>
    {known && createElement(icons[known.icon], { size: 24 })}
    {temperature && <span>{temperature}</span>}
    <strong>{time}</strong>
  </button>
}
