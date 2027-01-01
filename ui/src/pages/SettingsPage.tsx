import { useEffect } from 'react'
import { useAccount } from '../account/context'
import { MenuButton } from '../components/MenuButton'
import { DayColorsSection } from '../settings/DayColorsSection'
import { DayPanelSection } from '../settings/DayPanelSection'
import { FamilySection } from '../settings/FamilySection'
import { LanguageSection } from '../settings/LanguageSection'
import { PlaceSection } from '../settings/PlaceSection'
import { useTexts } from '../i18n/language'

export function SettingsPage() {
  const t = useTexts()
  const { reload } = useAccount()
  useEffect(() => { void reload() }, [reload])
  return <>
    <header className="page-heading"><MenuButton /><h1>{t.settings.title}</h1></header>
    <div className="settings-grid"><FamilySection /><div><LanguageSection /><PlaceSection /><DayPanelSection /><DayColorsSection /></div></div>
  </>
}
