/** The way to authBuddy and back: an authorization code with PKCE (root capability homebuddy-single-sign-on). */

export const CLIENT_ID = 'calendarbuddy'
export const CALLBACK_PATH = '/auth/callback'
const PENDING_KEY = 'calendarbuddy.sign-in'
/** State and destination of the sign-in this tab has completed; neither is a secret by then. */
const COMPLETED_KEY = 'calendarbuddy.signed-in'

/** What this tab remembers while it is away. */
export type Pending = { state: string; verifier: string; returnPath: string }

/** `auth.` beside the page's own host, so a visit through `localhost` stays on `localhost`. */
export function authHost(hostname: string) {
  const dot = hostname.indexOf('.')
  if (dot < 0 || /^[\d.]+$/.test(hostname)) throw new Error('No auth host belongs to this address')
  return `auth.${hostname.slice(dot + 1)}`
}

export const authOrigin = () => `https://${authHost(window.location.hostname)}`

export const redirectUri = () => `${window.location.origin}${CALLBACK_PATH}`

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const random = () => base64Url(crypto.getRandomValues(new Uint8Array(32)))

export const codeChallenge = async (verifier: string) =>
  base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))

/** Remembers a new state and verifier and returns the address that starts the authorization. */
export async function prepareAuthorization(returnPath: string) {
  const origin = authOrigin()
  const pending: Pending = { state: random(), verifier: random(), returnPath }
  const query = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    state: pending.state,
    code_challenge: await codeChallenge(pending.verifier),
    code_challenge_method: 'S256',
  })
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending))
  return `${origin}/api/auth/authorize?${query}`
}

/** Reads what was remembered and forgets it, so that it is used once. */
export function takePending(): Pending | null {
  try {
    const stored = sessionStorage.getItem(PENDING_KEY)
    sessionStorage.removeItem(PENDING_KEY)
    const pending = JSON.parse(stored ?? 'null') as Partial<Pending> | null
    return pending && typeof pending.state === 'string' && pending.state && typeof pending.verifier === 'string'
      ? { state: pending.state, verifier: pending.verifier, returnPath: String(pending.returnPath) }
      : null
  } catch {
    return null
  }
}

/**
 * The way back through authBuddy's pages (the browser's back button) can answer a sign-in that this
 * tab has completed already. This remembers enough to open its page again without an exchange.
 */
export function rememberCompleted(state: string, returnPath: string) {
  try {
    sessionStorage.setItem(COMPLETED_KEY, JSON.stringify({ state, returnPath }))
  } catch { /* the back button then ends on the page that says signing in did not work */ }
}

/** The destination of the completed sign-in with this state, if there is one. */
export function completedPath(state: string | null): string | null {
  try {
    const completed = JSON.parse(sessionStorage.getItem(COMPLETED_KEY) ?? 'null') as
      { state?: unknown; returnPath?: unknown } | null
    return state && completed?.state === state ? String(completed.returnPath) : null
  } catch {
    return null
  }
}

export function forgetSignIn() {
  try {
    sessionStorage.removeItem(PENDING_KEY)
    sessionStorage.removeItem(COMPLETED_KEY)
  } catch { /* nothing to forget */ }
}
