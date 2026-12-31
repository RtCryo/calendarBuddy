import { useSyncExternalStore } from 'react'

export const WIDE = '(min-width: 1201px)'
export const NARROW = '(max-width: 680px)'
/** Below this width the month shows dots and the bar has two rows. */
export const PHONE = '(max-width: 599px)'
/** From this width the bar writes the three views side by side. */
export const ROOMY = '(min-width: 821px)'

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    notify => {
      const list = window.matchMedia?.(query)
      list?.addEventListener('change', notify)
      return () => list?.removeEventListener('change', notify)
    },
    () => window.matchMedia?.(query).matches ?? false,
  )
}
