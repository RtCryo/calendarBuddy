import axios, { CanceledError, type InternalAxiosRequestConfig } from 'axios'
import { renew, tokenForRequest, tokenNumber } from '../auth/session'

export const api = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' } })

type Sent = InternalAxiosRequestConfig & {
  /** Which token the request carried. */
  tokenNumber?: number
  repeated?: boolean
}

api.interceptors.request.use(async (config: Sent) => {
  const token = await tokenForRequest()
  // Without a sign-in, for example after another account signed in, nothing is sent.
  if (!token) throw new CanceledError('Not signed in')
  config.headers.Authorization = `Bearer ${token}`
  config.tokenNumber = tokenNumber()
  return config
})

/**
 * A 401 is answered before anything is stored, so the request is repeated once with a new token. A
 * second 401 is an error like any other, so a wrongly configured API causes no loop.
 */
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
    const config = error.config as Sent | undefined
    if (!config || config.repeated) throw error
    if (config.tokenNumber === tokenNumber() && await renew() !== 'renewed') throw error
    config.repeated = true
    return api(config)
  },
)
