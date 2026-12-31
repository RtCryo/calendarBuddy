import { useEffect } from 'react'
import { useAccount } from '../account/context'
import { MenuButton } from '../components/MenuButton'
import { DayColorsSection } from '../settings/DayColorsSection'
import { DayPanelSection } from '../settings/DayPanelSection'
import { FamilySection } from '../settings/FamilySection'
import { PlaceSection } from '../settings/PlaceSection'

export function SettingsPage() {
  const { reload } = useAccount()
  useEffect(() => { void reload() }, [reload])
  return <>
    <header className="page-heading"><MenuButton /><h1>Settings</h1></header>
    <div className="settings-grid"><FamilySection /><div><PlaceSection /><DayPanelSection /><DayColorsSection /></div></div>
  </>
}
