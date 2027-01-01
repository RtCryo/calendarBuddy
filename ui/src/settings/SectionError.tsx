import { useAccount } from '../account/context'
import { useTexts } from '../i18n/language'

export function SectionError({ message }: { message: string }) {
  const t = useTexts()
  const { reload } = useAccount()
  return <div role="alert" className="notice notice-error">{message}
    <button type="button" className="button button-secondary" onClick={() => void reload()}>{t.common.retry}</button></div>
}
