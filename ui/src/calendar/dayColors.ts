import type { CSSProperties } from 'react'
import { colors, type DayColors } from '../api/calendar'
import type { Texts } from '../i18n/en'

export const DEFAULT_DAY_COLORS: DayColors = { past: 'gray', today: 'indigo', coming: 'white', selected: 'indigo' }

/** Day backgrounds: white, gray, light indigo, and the other member colors at 13 % over white, mixed in OKLab. */
export const tones: Record<string, string> = {
  white: '#ffffff', gray: '#eef2f6', indigo: '#e8e5fc', teal: '#e1eae7', coral: '#f7e6e2',
  rose: '#f6e4e8', amber: '#f0e8e0', sky: '#e2eaf1', violet: '#ebe6f2', slate: '#e5e7eb',
}
/** The member colors themselves, also used for today's circle and the selected day's frame, and graphite for general appointments. */
export const solids: Record<string, string> = {
  indigo: '#4f46b8', teal: '#116653', coral: '#ad3d2d', rose: '#a53059', amber: '#895500',
  sky: '#216493', violet: '#70449a', slate: '#46556c',
  graphite: '#1e2a4a',
}
export const backgroundKeys = ['white', 'gray', ...colors]

/** An unknown key, such as from a newer API, is shown as it is. */
export const colorName = (key: string, t: Texts) => t.colors[key as keyof Texts['colors']] ?? key

export function dayColorStyle(chosen: DayColors = DEFAULT_DAY_COLORS) {
  return { '--day-past': tones[chosen.past], '--day-today': tones[chosen.today], '--day-coming': tones[chosen.coming],
    '--today-accent': solids[chosen.today], '--selected-frame': solids[chosen.selected] } as CSSProperties
}
