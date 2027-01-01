import { useCallback, useEffect, useState } from 'react'
import { useAccount } from '../account/context'

export type Message = { id: string; title: string; text: string; action: string; to: string }

const family: Message = { id: 'family', title: 'Add family members', text: 'Then appointments can be assigned to them.',
  action: 'Add member', to: '/settings#family-heading' }
const place: Message = { id: 'place', title: 'Choose your town', text: 'Its weather appears next to the time.',
  action: 'Choose town', to: '/settings#place-heading' }

const DISMISSED_KEY = 'calendarbuddy.dismissed-messages'
const readDismissed = (): string[] => {
  try { return (localStorage.getItem(DISMISSED_KEY) ?? '').split(',').filter(Boolean) } catch { return [] }
}

/**
 * What the family could still set up. A message goes when its reason does, or when it is dismissed
 * in this browser; a dismissed one comes back only after its reason had gone in between.
 */
export function useMessages() {
  const { account } = useAccount()
  /** Null until a page has loaded the family. */
  const [hasMembers, setHasMembers] = useState<boolean | null>(null)
  const [dismissed, setDismissed] = useState(readDismissed)

  const settled = [...(hasMembers ? [family.id] : []), ...(account?.weatherPlace ? [place.id] : [])]
  if (dismissed.some(id => settled.includes(id))) setDismissed(dismissed.filter(id => !settled.includes(id)))
  useEffect(() => {
    try { localStorage.setItem(DISMISSED_KEY, dismissed.join(',')) } catch { /* kept for this page only */ }
  }, [dismissed])

  const messages = [...(hasMembers === false ? [family] : []), ...(account && !account.weatherPlace ? [place] : [])]
    .filter(message => !dismissed.includes(message.id))
  const dismiss = useCallback((id: string) => setDismissed(current => [...current, id]), [])
  return { messages, dismiss, reportFamily: setHasMembers }
}
