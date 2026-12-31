/**
 * The one owner of the user's token. The token, email, account id, and expiry live in memory only,
 * and nothing else calls `/api/auth/`.
 */
import { flushSync } from 'react-dom'
import {
  authOrigin, CALLBACK_PATH, CLIENT_ID, completedPath, forgetSignIn, prepareAuthorization, redirectUri,
  rememberCompleted, takePending,
} from './authorization'
import { browser } from './browser'
import { requestedPath, safeReturnPath } from './returnPath'

export type Session = {
  /** `checking`: nothing of the account is shown yet. `leaving`: the page is on its way elsewhere. */
  phase: 'checking' | 'ready' | 'leaving' | 'failed'
  /** Why no token could be obtained: authBuddy did not answer, or answered unexpectedly. */
  problem: 'unavailable' | 'error' | null
  /** A page restored by the browser, hidden until a renewal succeeds. */
  covered: boolean
  email: string | null
  /** After signing in: the page to open in place of the callback page. */
  returnPath: string
}

export type Renewal = 'renewed' | 'refused' | 'unavailable' | 'failed' | 'gone'

export type Grant = { token: string; email: string; accountId: string; expiresInSeconds: number }

/** Renew when less than this is left. */
const MARGIN = 60_000
const MIN_PAUSE = 5_000
const MAX_PAUSE = 30_000
/** A request without an answer must not keep every caller waiting. */
const TIMEOUT = 10_000

const START: Session = { phase: 'checking', problem: null, covered: false, email: null, returnPath: '/calendar' }

let session = START
const listeners = new Set<() => void>()

let token: string | null = null
let accountId: string | null = null
/** By the monotonic clock and by the wall clock: the first stands still while some devices sleep. */
let expiry = { monotonic: 0, wall: 0 }
/** Counts the tokens, so a late 401 does not renew a token that was replaced already. */
let tokens = 0
/** Counts how often the session was discarded, so an earlier answer cannot bring it back. */
let epoch = 0
let renewal: Promise<Renewal> | null = null
let signingOut: Promise<boolean> | null = null
/** Set once another account appears; the page is loading again. */
let reloading = false
let timer: ReturnType<typeof setTimeout> | undefined
let failures = 0
let notBefore = 0
let started = false

export const getSession = () => session
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
function update(change: Partial<Session>) {
  session = { ...session, ...change }
  listeners.forEach(listener => listener())
}

const remaining = () => Math.min(expiry.monotonic - performance.now(), expiry.wall - Date.now())

/** Changes whenever a new token is held. */
export const tokenNumber = () => tokens

/**
 * The token held in memory, also when it has just expired while authBuddy is unavailable. `null`
 * only when there is no sign-in. A token that is about to expire is renewed on the side.
 */
export function currentToken() {
  if (token && remaining() < MARGIN && performance.now() >= notBefore) void renew()
  return token
}

/**
 * The token for a request. One with less than a minute left is renewed first; while authBuddy does
 * not answer, the old one is used.
 */
export async function tokenForRequest() {
  if (reloading || (token && (remaining() <= 0 || (remaining() < MARGIN && performance.now() >= notBefore)))) await renew()
  return currentToken()
}

async function post(path: 'token' | 'refresh' | 'logout', body?: object) {
  const abort = new AbortController()
  const timeout = setTimeout(() => abort.abort(), TIMEOUT)
  try {
    const response = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: abort.signal,
    })
    // Read within the time limit as well.
    return { status: response.status, text: await response.text() }
  } catch {
    return { status: 0, text: '' }
  } finally {
    clearTimeout(timeout)
  }
}

function grantFrom(text: string): Grant | null {
  try {
    const grant = JSON.parse(text) as Partial<Grant>
    return typeof grant.token === 'string' && grant.token && typeof grant.email === 'string'
      && typeof grant.accountId === 'string' && grant.accountId
      && typeof grant.expiresInSeconds === 'number' && grant.expiresInSeconds > 0 ? grant as Grant : null
  } catch {
    return null
  }
}

function schedule(delay: number) {
  clearTimeout(timer)
  notBefore = performance.now() + Math.min(delay, MIN_PAUSE)
  timer = setTimeout(() => void renew(), delay)
}

/**
 * Takes over a token. Returns false when it belongs to another account than the one before: then
 * the page loads again, and the token is never used.
 */
export function adoptSession(grant: Grant, sentAt = { monotonic: performance.now(), wall: Date.now() }) {
  if (accountId !== null && grant.accountId !== accountId) {
    reloading = true
    discard()
    browser.reload()
    return false
  }
  token = grant.token
  accountId = grant.accountId
  const lifetime = grant.expiresInSeconds * 1000
  expiry = { monotonic: sentAt.monotonic + lifetime, wall: sentAt.wall + lifetime }
  tokens++
  failures = 0
  schedule(Math.max(remaining() - MARGIN, MIN_PAUSE))
  update({ phase: 'ready', problem: null, covered: false, email: grant.email })
  return true
}

/** Forgets the sign-in. Everything that shows data of the account goes with it. */
function discard() {
  epoch++
  renewal = null
  token = null
  accountId = null
  clearTimeout(timer)
  update({ phase: 'leaving', problem: null, covered: false, email: null })
}

/** One renewal at a time; everyone who asks meanwhile gets its result. */
export function renew(): Promise<Renewal> {
  // Never settles: whoever waits sends nothing, with neither the old token nor the new one.
  if (reloading) return new Promise<Renewal>(() => {})
  if (session.phase === 'leaving') return Promise.resolve('gone')
  if (renewal) return renewal
  const startedIn = epoch
  const sentAt = { monotonic: performance.now(), wall: Date.now() }
  const run: Promise<Renewal> = post('refresh').then(({ status, text }): Renewal | Promise<Renewal> => {
    if (startedIn !== epoch) return 'gone'
    renewal = null
    const grant = status === 200 ? grantFrom(text) : null
    if (grant) return adoptSession(grant, sentAt) ? 'renewed' : new Promise<Renewal>(() => {})
    if (status === 401) {
      // Signing out answers for itself; the refusal it causes must not start a new sign-in beside it.
      if (signingOut) return 'gone'
      void startSignIn(requestedPath(window.location))
      return 'refused'
    }
    const unavailable = status === 0 || status === 429 || status >= 500
    if (unavailable) {
      const pause = Math.min(1000 * 2 ** failures++, MAX_PAUSE)
      schedule(pause)
      update({ problem: 'unavailable' })
      return 'unavailable'
    }
    clearTimeout(timer)
    notBefore = performance.now() + MIN_PAUSE
    update({ problem: 'error' })
    return 'failed'
  })
  renewal = run
  return run
}

/** Sends the browser to authBuddy, which sends it back to `returnPath`. */
export async function startSignIn(returnPath: string) {
  discard()
  update({ returnPath })
  try {
    browser.replace(await prepareAuthorization(returnPath))
  } catch {
    update({ phase: 'failed' })
  }
}

/** The callback page: the code leaves the address before anything else happens. */
async function completeSignIn() {
  const answer = new URLSearchParams(window.location.hash.slice(1))
  window.history.replaceState(window.history.state, '', CALLBACK_PATH)
  const state = answer.get('state')
  const pending = takePending()
  const done = pending && state === pending.state ? null : completedPath(state)
  if (done !== null) {
    const returnPath = safeReturnPath(done)
    window.history.replaceState(window.history.state, '', returnPath)
    update({ returnPath })
    return void renew()
  }
  const returnPath = safeReturnPath(pending?.returnPath)
  update({ returnPath })
  const code = answer.get('code')
  if (!pending || !code || state !== pending.state) return update({ phase: 'failed' })
  const sentAt = { monotonic: performance.now(), wall: Date.now() }
  const { status, text } = await post('token',
    { clientId: CLIENT_ID, code, codeVerifier: pending.verifier, redirectUri: redirectUri() })
  const grant = status === 200 ? grantFrom(text) : null
  // A code is valid once, so an exchange is never repeated.
  if (!grant) return update({ phase: 'failed' })
  rememberCompleted(pending.state, returnPath)
  adoptSession(grant, sentAt)
}

/** Ends the sign-in of this browser for all products. Returns false while the user is still signed in. */
export function signOut(): Promise<boolean> {
  signingOut ??= post('logout').then(({ status }) => {
    if (status !== 204) return false
    discard()
    forgetSignIn()
    try {
      // The sign-in page of the auth host.
      browser.replace(`${authOrigin()}/`)
    } catch {
      update({ phase: 'failed' })
    }
    return true
  }).finally(() => { signingOut = null })
  return signingOut
}

function onVisibilityChange() {
  if (document.visibilityState !== 'visible') return
  if (session.phase === 'ready' || (session.phase === 'checking' && session.problem)) void renew()
}

/** A page about to be kept by the browser is hidden, so that it does not come back with its data on screen. */
function onPageHide(event: PageTransitionEvent) {
  // Rendered before the browser puts the page away.
  if (event.persisted && session.phase === 'ready') flushSync(() => update({ covered: true }))
}

function onPageShow(event: PageTransitionEvent) {
  if (!event.persisted) return
  // A request from before the page was left may never answer.
  epoch++
  renewal = null
  signingOut = null
  update(token ? { phase: 'ready', covered: true, problem: null } : { phase: 'checking', problem: null })
  void renew()
}

/** Tokens of earlier versions. */
function removeOldTokens() {
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[storage].removeItem('calendarbuddy.token')
      window[storage].removeItem('calendarbuddy.email')
    } catch { /* blocked storage holds nothing */ }
  }
}

/** Runs once for each load of the page. */
export function startSession() {
  if (started) return
  started = true
  removeOldTokens()
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', onPageHide)
  window.addEventListener('pageshow', onPageShow)
  if (window.location.pathname === CALLBACK_PATH) void completeSignIn()
  else if (!token) void renew()
}

/** For tests: the state of a page that was just loaded. */
export function resetSession() {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('pagehide', onPageHide)
  window.removeEventListener('pageshow', onPageShow)
  epoch++
  session = START
  token = accountId = null
  renewal = signingOut = null
  reloading = started = false
  failures = notBefore = tokens = 0
  expiry = { monotonic: 0, wall: 0 }
  listeners.clear()
}
