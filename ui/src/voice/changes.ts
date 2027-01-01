import { useEffect, useRef, useSyncExternalStore } from 'react'

const CHANGED = 'calendarbuddy:data-changed'

export const announceDataChanged = () => window.dispatchEvent(new Event(CHANGED))

const CONVERSATION = 'calendarbuddy:conversation'
let talking = false

/** Called by the widget when a conversation begins or ends. */
export function announceConversation(active: boolean) {
  talking = active
  window.dispatchEvent(new Event(CONVERSATION))
}

function subscribe(listener: () => void) {
  window.addEventListener(CONVERSATION, listener)
  return () => window.removeEventListener(CONVERSATION, listener)
}

/** Whether someone talks to the voice assistant now. */
export const useConversation = () => useSyncExternalStore(subscribe, () => talking)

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
