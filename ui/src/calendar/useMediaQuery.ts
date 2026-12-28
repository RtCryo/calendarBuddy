import { useSyncExternalStore } from 'react'

export const WIDE = '(min-width: 1201px)'
export const NARROW = '(max-width: 680px)'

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
