import { useState } from 'react'
import { accountApi } from '../api/calendar'
import { useAccount } from '../account/context'
import { languages, useLanguage, useTexts } from '../i18n/language'
import { SectionError } from './SectionError'

export function LanguageSection() {
  const t = useTexts()
  const shown = useLanguage()
  const { account, setAccount } = useAccount()
  const [saving, setSaving] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  // Not disabled while saving, which would take the focus from the choice.
  const save = async (language: string) => {
    if (saving !== null) return
    setSaving(language)
    setFailed(false)
    try { setAccount(await accountApi.setLanguage(language)) }
    catch { setFailed(true) }
    finally { setSaving(null) }
  }

  return <section className="surface settings-section" aria-labelledby="language-heading">
    <header><div><h2 id="language-heading">{t.settings.language.title}</h2><p>{t.settings.language.hint}</p></div></header>
    {!account ? <SectionError message={t.settings.language.loadFailed} />
      : <label className="field">{t.settings.language.label}
        <select value={saving ?? shown} aria-busy={saving !== null} onChange={event => void save(event.target.value)}>
          {languages.map(({ key, name }) => <option key={key} value={key} lang={key}>{name}</option>)}
        </select></label>}
    {failed && <p role="alert" className="error-message">{t.settings.language.saveFailed}</p>}
  </section>
}
