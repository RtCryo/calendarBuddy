import { createContext, useContext } from 'react'

/**
 * Both pages load the family anyway. They tell the shell whether it has members, so the
 * count of messages needs no request of its own.
 */
export const FamilyReportContext = createContext<(hasMembers: boolean) => void>(() => undefined)
export const useFamilyReport = () => useContext(FamilyReportContext)
