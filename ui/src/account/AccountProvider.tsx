import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { accountApi, type Account } from '../api/calendar'
import { setAccountZone } from '../calendar/dates'
import { useDataChanged } from '../voice/changes'
import { AccountContext, useAccount } from './context'

/**
 * Loads the account once. The sidebar shows at once; the pages wait in `AccountReady`.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setLoaded] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  /** Counts up with every request and every saved setting, so an older answer never replaces a newer state. */
  const issued = useRef(0)
  const applied = useRef(0)
  const setAccount = useCallback((saved: Account) => { applied.current = ++issued.current; setLoaded(saved) }, [])
  const reload = useCallback(() => {
    const ticket = ++issued.current
    return accountApi.get().then(loaded => {
      // A newer request that fails or is still running does not discard this answer.
      if (ticket < applied.current) return
      applied.current = ticket
      setAccountZone(loaded.timeZone)
      setLoaded(loaded)
    }).catch(() => undefined)
  }, [])
  useEffect(() => { void reload().finally(() => setReady(true)) }, [reload])
  // Settings can change by voice too. The pages stay rendered, so nothing typed is lost.
  useDataChanged(() => void reload())
  return <AccountContext.Provider value={{ account, ready, setAccount, reload }}>{children}</AccountContext.Provider>
}

/** Pages convert dates in the account's time zone and show its day colors, so no default colors flash up. */
export function AccountReady({ children }: { children: ReactNode }) {
  return useAccount().ready ? children : <p role="status">Loading your workspace…</p>
}
