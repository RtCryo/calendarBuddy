import type { WeatherPlace } from '../api/calendar'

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
const codes: [number[], Condition, string][] = [
  [[0], 'sun', 'Clear'], [[1], 'sun', 'Mostly clear'], [[2], 'partly', 'Partly cloudy'], [[3], 'cloud', 'Overcast'],
  [[45, 48], 'fog', 'Fog'], [[51, 53, 55], 'drizzle', 'Drizzle'], [[56, 57], 'drizzle', 'Freezing drizzle'],
  [[61, 63, 65], 'rain', 'Rain'], [[66, 67], 'rain', 'Freezing rain'], [[71, 73, 75, 77], 'snow', 'Snow'],
  [[80, 81, 82], 'rain', 'Rain showers'], [[85, 86], 'snow', 'Snow showers'], [[95, 96, 99], 'storm', 'Thunderstorm'],
]
/** A WMO weather code as an icon and a text, or null for a code we do not know. */
export function condition(code: number) {
  const found = codes.find(([list]) => list.includes(code))
  return found ? { icon: found[1], text: found[2] } : null
}

export type Forecast = {
  current: { temperature_2m: number; weather_code: number }
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[] }
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] }
}

type Entry = { key: string; data: Forecast | null; loadedAt: number; attemptedAt: number; pending: Promise<void> | null }
let cache: Entry | null = null
export const resetWeatherCache = () => { cache = null }

/** At most one request every 30 minutes per open page; after a failure the last values stay for two hours. */
export async function loadForecast(place: WeatherPlace, timeZone: string): Promise<Forecast | null> {
  const key = `${place.latitude},${place.longitude},${timeZone}`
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
  return Date.now() - entry.loadedAt <= KEEP ? entry.data : null
}

export type PlaceResult = { id: number; name: string; latitude: number; longitude: number; admin1?: string; country?: string }

export async function searchPlaces(name: string) {
  return (await read<{ results?: PlaceResult[] }>(SEARCH, { name, count: '5', language: 'en' })).results ?? []
}
