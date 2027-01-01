import { createContext, useContext } from 'react'
import type { Account } from '../api/calendar'

export type AccountState = {
  /** Null while loading or when the settings could not be loaded. */
  account: Account | null
  /** Whether the first loading has ended, well or not. */
  ready?: boolean
  setAccount: (account: Account) => void
  /** Reads the settings again, so changes made on another device show up. */
  reload: () => Promise<void>
}

export const AccountContext = createContext<AccountState>({ account: null, setAccount: () => undefined, reload: async () => undefined })
export const useAccount = () => useContext(AccountContext)
