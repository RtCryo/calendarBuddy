import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { renew, startSession, startSignIn } from './session'
import { useSession } from './useSession'
import { useTexts } from '../i18n/language'

function Notice({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <main className="session-page">
    <div className="surface empty-state">
      <h1>{title}</h1>
      <p role="status">{text}</p>
      {action && <button type="button" className="button button-primary" onClick={onAction}>{action}</button>}
    </div>
  </main>
}

/** Shows the pages only to a signed-in user, and says what stands in the way otherwise. */
export function SessionGate() {
  const t = useTexts()
  const { phase, problem, covered, returnPath } = useSession()
  useEffect(startSession, [])

  if (phase === 'failed') return <Notice title={t.session.failedTitle}
    text={t.session.failed} action={t.session.tryAgain} onAction={() => void startSignIn(returnPath)} />
  if (phase === 'leaving') return <Notice title="calendarBuddy" text={t.session.opening} />

  const waiting = problem === 'unavailable'
    ? <Notice title={t.session.unavailableTitle} text={t.session.unavailable}
      action={t.session.tryNow} onAction={() => void renew()} />
    : problem === 'error'
      ? <Notice title={t.session.failedTitle} text={t.session.unexpected}
        action={t.session.tryAgain} onAction={() => void renew()} />
      : <Notice title="calendarBuddy" text={t.session.signingIn} />

  if (phase === 'checking') return waiting
  // A restored page stays mounted but hidden, so its input survives the check.
  return <>
    {covered && waiting}
    <div hidden={covered}><Outlet /></div>
  </>
}
