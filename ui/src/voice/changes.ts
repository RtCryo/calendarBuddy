import { useEffect, useRef } from 'react'

const CHANGED = 'calendarbuddy:data-changed'

export const announceDataChanged = () => window.dispatchEvent(new Event(CHANGED))

/** Runs the newest `reload` after data changed outside the page, for example by voice. */
export function useDataChanged(reload: () => void) {
  const latest = useRef(reload)
  useEffect(() => { latest.current = reload })
  useEffect(() => {
    const listener = () => latest.current()
    window.addEventListener(CHANGED, listener)
    return () => window.removeEventListener(CHANGED, listener)
  }, [])
}
