import { useState } from 'react'
import { accountApi, DEFAULT_DAY_PANEL_SECONDS } from '../api/calendar'
import { useAccount } from '../account/context'
import { SectionError } from './SectionError'

const choices = [[15, '15 seconds'], [30, '30 seconds'], [60, '1 minute'], [120, '2 minutes'], [300, '5 minutes'], [600, '10 minutes'], [0, 'Never']] as const

export function DayPanelSection() {
  const { account, setAccount } = useAccount()
  const [saving, setSaving] = useState<number | null>(null)
  const [error, setError] = useState('')
  const stored = account?.dayPanelSeconds ?? DEFAULT_DAY_PANEL_SECONDS

  const save = async (seconds: number) => {
    setSaving(seconds)
    setError('')
    try { setAccount(await accountApi.setDayPanelSeconds(seconds)) }
    catch { setError('The pause could not be saved. Try again.') }
    finally { setSaving(null) }
  }

  return <section className="surface settings-section" aria-labelledby="panel-heading">
    <header><div><h2 id="panel-heading">Day panel</h2><p>An unused day, or on small screens the unused calendar, gives way to the time and weather.</p></div></header>
    {!account ? <SectionError message="The day panel setting could not be loaded." />
      : <label className="field">Show time and weather after
        <select value={saving ?? stored} disabled={saving !== null} onChange={event => void save(Number(event.target.value))}>
          {choices.map(([seconds, label]) => <option key={seconds} value={seconds}>{label}</option>)}
          {!choices.some(([seconds]) => seconds === stored) && <option value={stored}>{stored} seconds</option>}
        </select></label>}
    {error && <p role="alert" className="error-message">{error}</p>}
  </section>
}
