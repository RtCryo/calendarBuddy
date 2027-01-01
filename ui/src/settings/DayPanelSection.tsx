import { useState } from 'react'
import { accountApi, DEFAULT_DAY_PANEL_SECONDS } from '../api/calendar'
import { useAccount } from '../account/context'
import { SectionError } from './SectionError'
import { useTexts } from '../i18n/language'
import type { Texts } from '../i18n/en'

const choices = [15, 30, 60, 120, 300, 600, 0]
const label = (seconds: number, t: Texts) => seconds === 0 ? t.settings.dayPanel.never
  : seconds < 60 ? t.settings.dayPanel.seconds(seconds) : t.settings.dayPanel.minutes(seconds / 60)

export function DayPanelSection() {
  const t = useTexts()
  const { account, setAccount } = useAccount()
  const [saving, setSaving] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const stored = account?.dayPanelSeconds ?? DEFAULT_DAY_PANEL_SECONDS

  const save = async (seconds: number) => {
    setSaving(seconds)
    setFailed(false)
    try { setAccount(await accountApi.setDayPanelSeconds(seconds)) }
    catch { setFailed(true) }
    finally { setSaving(null) }
  }

  return <section className="surface settings-section" aria-labelledby="panel-heading">
    <header><div><h2 id="panel-heading">{t.settings.dayPanel.title}</h2><p>{t.settings.dayPanel.hint}</p></div></header>
    {!account ? <SectionError message={t.settings.dayPanel.loadFailed} />
      : <label className="field">{t.settings.dayPanel.label}
        <select value={saving ?? stored} disabled={saving !== null} onChange={event => void save(Number(event.target.value))}>
          {choices.map(seconds => <option key={seconds} value={seconds}>{label(seconds, t)}</option>)}
          {!choices.includes(stored) && <option value={stored}>{t.settings.dayPanel.seconds(stored)}</option>}
        </select></label>}
    {failed && <p role="alert" className="error-message">{t.settings.dayPanel.saveFailed}</p>}
  </section>
}
