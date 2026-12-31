import { CloudIcon, FogIcon, PartlyCloudyIcon, RainIcon, SnowIcon, StormIcon, SunIcon } from '../components/Icons'
import type { Condition, Temperatures } from './openMeteo'

export const icons: Record<Condition, typeof SunIcon> = {
  sun: SunIcon, partly: PartlyCloudyIcon, cloud: CloudIcon, fog: FogIcon, drizzle: RainIcon, rain: RainIcon, snow: SnowIcon, storm: StormIcon,
}

export const degrees = (value: number | undefined) => value === undefined || !Number.isFinite(value) ? '' : `${Math.round(value)}°`

export const todayText = ({ lowest, highest }: Temperatures) =>
  lowest !== undefined && highest !== undefined ? `${degrees(lowest)} to ${degrees(highest)} today`
    : lowest !== undefined ? `Lowest ${degrees(lowest)} today`
      : highest !== undefined ? `Highest ${degrees(highest)} today` : ''
