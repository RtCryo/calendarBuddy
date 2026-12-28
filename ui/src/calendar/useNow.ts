import { useEffect, useState } from 'react'

/** The current time, updated at every full minute and when the page becomes visible again. */
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      clearTimeout(timer)
      setNow(new Date())
      timer = setTimeout(tick, 60000 - Date.now() % 60000)
    }
    timer = setTimeout(tick, 60000 - Date.now() % 60000)
    document.addEventListener('visibilitychange', tick)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', tick) }
  }, [])
  return now
}
