import { CloudIcon, FogIcon, PartlyCloudyIcon, RainIcon, SnowIcon, StormIcon, SunIcon } from '../components/Icons'
import type { Texts } from '../i18n/en'
import type { Condition, Temperatures } from './openMeteo'

export const icons: Record<Condition, typeof SunIcon> = {
  sun: SunIcon, partly: PartlyCloudyIcon, cloud: CloudIcon, fog: FogIcon, drizzle: RainIcon, rain: RainIcon, snow: SnowIcon, storm: StormIcon,
}

export const degrees = (value: number | undefined) => value === undefined || !Number.isFinite(value) ? '' : `${Math.round(value)}°`

export const todayText = ({ lowest, highest }: Temperatures, t: Texts) =>
  lowest !== undefined && highest !== undefined ? t.weather.rangeToday(degrees(lowest), degrees(highest))
    : lowest !== undefined ? t.weather.lowestToday(degrees(lowest))
      : highest !== undefined ? t.weather.highestToday(degrees(highest)) : ''
