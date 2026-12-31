import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { SignOutIcon } from '../components/Icons'
import { signOut } from './session'

export function SignOutButton() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function leave() {
    setPending(true)
    const signedOut = await signOut()
    setFailed(!signedOut)
    setPending(false)
  }

  return <>
    <IconButton label="Sign out" icon={<SignOutIcon />} className="quiet sign-out" disabled={pending} onClick={() => void leave()} />
    {/* Outside the sidebar, which would clip the dialog and lay it below the page. */}
    {failed && createPortal(<Dialog labelledBy="sign-out-failed" onClose={() => setFailed(false)}>
      <h2 id="sign-out-failed">You are still signed in</h2>
      <p role="alert">Signing out did not work, because the sign-in service did not confirm it.</p>
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={() => setFailed(false)}>Close</button>
        <button type="button" className="button button-primary" disabled={pending} autoFocus onClick={() => void leave()}>Try again</button>
      </div>
    </Dialog>, document.body)}
  </>
}
