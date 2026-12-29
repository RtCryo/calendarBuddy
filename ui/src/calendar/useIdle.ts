import { useEffect, useRef } from 'react'

// Moving the mouse is not use: it drifts over a calendar nobody is working in.
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']

/**
 * Calls `onIdle` after this time without any use of the page; 0 never does. A change of `shown`, such
 * as another day shown by voice, starts the time again.
 */
export function useIdle(seconds: number, onIdle: () => void, shown: string) {
  const idle = useRef(onIdle)
  useEffect(() => { idle.current = onIdle })
  useEffect(() => {
    if (!seconds) return
    let wait: ReturnType<typeof setTimeout>
    const start = () => {
      clearTimeout(wait)
      wait = setTimeout(() => idle.current(), seconds * 1000)
    }
    // On the whole page: someone working in the calendar is not idle.
    ACTIVITY.forEach(name => window.addEventListener(name, start, { capture: true, passive: true }))
    start()
    return () => {
      clearTimeout(wait)
      ACTIVITY.forEach(name => window.removeEventListener(name, start, { capture: true }))
    }
  }, [seconds, shown])
}
