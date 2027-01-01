import { useSyncExternalStore } from 'react'
import { de } from './de'
import { en, type Texts } from './en'

export type Language = 'en' | 'de'
/** Each language with its own name, so that everybody finds theirs. */
export const languages: readonly { key: Language; name: string }[] = [{ key: 'en', name: 'English' }, { key: 'de', name: 'Deutsch' }]

const catalogs: Record<Language, Texts> = { en, de }
const KEY = 'calendarbuddy.language'
/** An unknown or missing language, such as from an older API, counts as English. */
const known = (value: unknown): Language => value === 'de' ? 'de' : 'en'

let language: Language = 'en'
const listeners = new Set<() => void>()

function apply(next: Language) {
  document.documentElement.lang = next
  if (next === language) return
  language = next
  listeners.forEach(listener => listener())
}

/** Starts with the language remembered from the last visit, until the account says which one it is. */
export function restoreLanguage() {
  let remembered: string | null = null
  try { remembered = localStorage.getItem(KEY) } catch { /* blocked storage remembers nothing */ }
  apply(known(remembered))
}

/** Shows the account's language and remembers it for the next time the page loads. */
export function setLanguage(wanted: string | undefined) {
  const next = known(wanted)
  try { localStorage.setItem(KEY, next) } catch { /* kept for this page only */ }
  apply(next)
}

export const getLanguage = () => language

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage)
/** The texts in the current language. */
export const useTexts = () => catalogs[useLanguage()]

// Before anything renders, so that no text appears in another language first.
restoreLanguage()
