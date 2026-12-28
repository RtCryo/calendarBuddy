import axios from 'axios'
import { clearSession, getToken } from '../auth/storage'

/** The normal sign-in flow: forget the session and return to the current page after signing in. */
export function expireSession() {
  if (window.location.pathname === '/login' || window.location.pathname === '/register') return
  const path = `${window.location.pathname}${window.location.search}${window.location.hash}`
  clearSession()
  window.location.assign(`/login?next=${encodeURIComponent(path)}`)
}

export const api = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' } })

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && !config.url?.startsWith('/auth/')) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) expireSession()
    return Promise.reject(error)
  },
)
