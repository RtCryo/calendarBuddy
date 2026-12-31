import { useEffect } from 'react'
import { announceDataChanged } from '../voice/changes'

const EVERY = 60_000

/**
 * Lets the open pages read their data again while they are visible, so changes made on other devices
 * appear. It takes the same way as a change by voice, which keeps dialogs and input.
 */
export function useRefreshWhileVisible() {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined
    const restart = () => {
      clearInterval(timer)
      timer = document.visibilityState === 'visible' ? setInterval(announceDataChanged, EVERY) : undefined
    }
    const onVisibilityChange = () => {
      restart()
      if (document.visibilityState === 'visible') announceDataChanged()
    }
    restart()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])
}
