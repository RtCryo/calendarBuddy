import type { WeatherPlace } from '../api/calendar'
import type { Texts } from '../i18n/en'
import type { Language } from '../i18n/language'

/**
 * Weather from Open-Meteo, requested by the browser itself. These requests use `fetch` and never
 * the API client: no token, cookie, or page address leaves the calendar.
 */
const FORECAST = 'https://api.open-meteo.com/v1/forecast'
const SEARCH = 'https://geocoding-api.open-meteo.com/v1/search'
const REFRESH = 30 * 60 * 1000
const KEEP = 2 * 60 * 60 * 1000

const anonymous: RequestInit = { credentials: 'omit', referrerPolicy: 'no-referrer' }

async function read<T>(url: string, params: Record<string, string>): Promise<T> {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`, anonymous)
  if (!response.ok) throw new Error(`Weather service answered ${response.status}`)
  return response.json() as Promise<T>
}

export type Condition = 'sun' | 'partly' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm'
const codes: [number[], Condition, keyof Texts['weather']['conditions']][] = [
  [[0], 'sun', 'clear'], [[1], 'sun', 'mostlyClear'], [[2], 'partly', 'partlyCloudy'], [[3], 'cloud', 'overcast'],
  [[45, 48], 'fog', 'fog'], [[51, 53, 55], 'drizzle', 'drizzle'], [[56, 57], 'drizzle', 'freezingDrizzle'],
  [[61, 63, 65], 'rain', 'rain'], [[66, 67], 'rain', 'freezingRain'], [[71, 73, 75, 77], 'snow', 'snow'],
  [[80, 81, 82], 'rain', 'rainShowers'], [[85, 86], 'snow', 'snowShowers'], [[95, 96, 99], 'storm', 'thunderstorm'],
]
/** A WMO weather code as an icon and the key of its text, or null for a code we do not know. */
export function condition(code: number) {
  const found = codes.find(([list]) => list.includes(code))
  return found ? { icon: found[1], key: found[2] } : null
}

export type Forecast = {
  current: { temperature_2m: number; weather_code: number }
  // A single value can be missing (null) in an answer.
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[] }
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] }
}

export type Temperatures = { lowest?: number; highest?: number }

const value = (number: number | null | undefined) => Number.isFinite(number) ? number as number : undefined

/** By date, not by position: a forecast loaded before midnight still begins with yesterday. */
export function temperaturesOn({ daily }: Forecast, date: string): Temperatures {
  const index = daily.time.indexOf(date)
  return { lowest: value(daily.temperature_2m_min[index]), highest: value(daily.temperature_2m_max[index]) }
}

/** Where each day's bar starts and ends, in percent of the range all the days span. */
export function temperatureBars(days: Temperatures[]) {
  const values = days.flatMap(day => [day.lowest, day.highest]).filter(item => item !== undefined)
  const min = Math.min(...values)
  const range = Math.max(...values) - min
  return days.map(({ lowest, highest }) => lowest === undefined || highest === undefined ? null
    : range === 0 ? { start: 0, end: 100 }
      : { start: (lowest - min) / range * 100, end: (highest - min) / range * 100 })
}

type Entry = { key: string; data: Forecast | null; loadedAt: number; attemptedAt: number; pending: Promise<void> | null }
let cache: Entry | null = null
export const resetWeatherCache = () => { cache = null }

const usable = (entry: Entry) => Date.now() - entry.loadedAt <= KEEP ? entry.data : null
const keyOf = (place: WeatherPlace, timeZone: string) => `${place.latitude},${place.longitude},${timeZone}`

/** The forecast already loaded for this place, so reopening the weather shows it at once. */
export function cachedForecast(place: WeatherPlace, timeZone: string) {
  return cache?.key === keyOf(place, timeZone) ? usable(cache) : null
}

/** At most one request every 30 minutes per open page; after a failure the last values stay for two hours. */
export async function loadForecast(place: WeatherPlace, timeZone: string): Promise<Forecast | null> {
  const key = keyOf(place, timeZone)
  if (cache?.key !== key) cache = { key, data: null, loadedAt: 0, attemptedAt: 0, pending: null }
  const entry = cache
  if (!entry.pending && Date.now() - entry.attemptedAt >= REFRESH) {
    entry.attemptedAt = Date.now()
    entry.pending = read<Forecast>(FORECAST, {
      latitude: String(place.latitude), longitude: String(place.longitude), timezone: timeZone,
      current: 'temperature_2m,weather_code', hourly: 'temperature_2m,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min', forecast_days: '4',
    }).then(data => {
      if (!data.current || !data.hourly || !data.daily) throw new Error('Unexpected answer')
      entry.data = data
      entry.loadedAt = Date.now()
    }).catch(() => undefined).finally(() => { entry.pending = null })
  }
  await entry.pending
  return usable(entry)
}

export type PlaceResult = { id: number; name: string; latitude: number; longitude: number; admin1?: string; country?: string }

export async function searchPlaces(name: string, language: Language) {
  return (await read<{ results?: PlaceResult[] }>(SEARCH, { name, count: '5', language })).results ?? []
}
