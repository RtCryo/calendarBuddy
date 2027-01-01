import { createContext } from 'react'

/** Opens the menu that stands for the sidebar in smaller windows, and how many messages wait in it; null where the sidebar is shown. */
export const MenuContext = createContext<{ open: () => void; messages: number } | null>(null)
