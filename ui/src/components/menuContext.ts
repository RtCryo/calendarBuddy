import { createContext } from 'react'

/** Opens the menu that stands for the sidebar in smaller windows; null where the sidebar is shown. */
export const MenuContext = createContext<(() => void) | null>(null)
