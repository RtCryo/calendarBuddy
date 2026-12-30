import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { accountApi, type Account } from '../api/calendar'
import { setAccountZone } from '../calendar/dates'
import { useDataChanged } from '../voice/changes'
import { AccountContext } from './context'

/**
 * Loads the account once before the pages render: they convert dates in its time zone and
 * show its day colors, so no default colors flash up.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setLoaded] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  /** Counts up with every request and every saved setting, so an older answer never replaces a newer state. */
  const latest = useRef(0)
  const setAccount = useCallback((saved: Account) => { latest.current++; setLoaded(saved) }, [])
  const reload = useCallback(() => {
    const ticket = ++latest.current
    return accountApi.get().then(loaded => {
      if (ticket !== latest.current) return
      setAccountZone(loaded.timeZone)
      setLoaded(loaded)
    }).catch(() => undefined)
  }, [])
  useEffect(() => { void reload().finally(() => setReady(true)) }, [reload])
  // Settings can change by voice too. The pages stay rendered, so nothing typed is lost.
  useDataChanged(() => void reload())
  return <AccountContext.Provider value={{ account, setAccount, reload }}>
    {ready ? children : <p role="status">Loading your workspace…</p>}
  </AccountContext.Provider>
}
