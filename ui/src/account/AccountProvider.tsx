import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { accountApi, type Account } from '../api/calendar'
import { setAccountZone } from '../calendar/dates'
import { setLanguage, useTexts } from '../i18n/language'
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
  const setAccount = useCallback((saved: Account) => {
    applied.current = ++issued.current
    // Before the account is stored, so that no page shows it in the language before.
    setLanguage(saved.language)
    setLoaded(saved)
  }, [])
  const reload = useCallback(() => {
    const ticket = ++issued.current
    return accountApi.get().then(loaded => {
      // A newer request that fails or is still running does not discard this answer.
      if (ticket < applied.current) return
      applied.current = ticket
      setAccountZone(loaded.timeZone)
      setLanguage(loaded.language)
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
  const t = useTexts()
  return useAccount().ready ? children : <p role="status">{t.shell.loading}</p>
}
