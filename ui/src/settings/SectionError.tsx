import { useAccount } from '../account/context'

export function SectionError({ message }: { message: string }) {
  const { reload } = useAccount()
  return <div role="alert" className="notice notice-error">{message}
    <button type="button" className="button button-secondary" onClick={() => void reload()}>Retry</button></div>
}
