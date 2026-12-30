import { vi } from 'vitest'
import { adoptSession, resetSession } from './auth/session'

/** Makes `matchMedia` answer as a viewport of this width would. */
export function setViewport(width: number) {
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query)
    const max = /max-width:\s*(\d+)px/.exec(query)
    return { matches: (!min || width >= Number(min[1])) && (!max || width <= Number(max[1])), media: query,
      addEventListener: () => undefined, removeEventListener: () => undefined }
  } })
}
export const resetViewport = () => { delete (window as { matchMedia?: unknown }).matchMedia }

/** A page that has obtained its token already. */
export function signIn(token = 'token', email = 'family@example.com', expiresInSeconds = 900) {
  resetSession()
  adoptSession({ token, email, accountId: 'account-1', expiresInSeconds })
}

export const grant = (token: string, accountId = 'account-1', expiresInSeconds = 900) =>
  ({ token, email: 'family@example.com', accountId, expiresInSeconds })

/**
 * Stands in for authBuddy behind `/api/auth/`. Each request takes the next answer, the last one
 * repeats: a grant, a status, `offline`, or `silent` for no answer at all.
 */
export function fakeAuth(...answers: (object | number | 'offline' | 'silent')[]) {
  const fetch = vi.fn((_url: string, init?: RequestInit) => {
    const answer = answers.length > 1 ? answers.shift()! : answers[0]
    if (answer === 'offline') return Promise.reject(new TypeError('Failed to fetch'))
    if (answer === 'silent') return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })
    return Promise.resolve(typeof answer === 'number'
      ? new Response(answer === 204 ? null : '{}', { status: answer })
      : new Response(JSON.stringify(answer), { status: 200 }))
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
