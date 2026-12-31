import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { renew, startSession, startSignIn } from './session'
import { useSession } from './useSession'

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
  const { phase, problem, covered, returnPath } = useSession()
  useEffect(startSession, [])

  if (phase === 'failed') return <Notice title="Signing in did not work"
    text="The sign-in could not be completed. Nothing was changed." action="Try again" onAction={() => void startSignIn(returnPath)} />
  if (phase === 'leaving') return <Notice title="calendarBuddy" text="Opening sign-in…" />

  const waiting = problem === 'unavailable'
    ? <Notice title="Sign-in is temporarily unavailable" text="calendarBuddy keeps trying and opens as soon as it can."
      action="Try now" onAction={() => void renew()} />
    : problem === 'error'
      ? <Notice title="Signing in did not work" text="The sign-in service gave an unexpected answer."
        action="Try again" onAction={() => void renew()} />
      : <Notice title="calendarBuddy" text="Signing you in…" />

  if (phase === 'checking') return waiting
  // A restored page stays mounted but hidden, so its input survives the check.
  return <>
    {covered && waiting}
    <div hidden={covered}><Outlet /></div>
  </>
}
