import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Account } from '../api/calendar'
import { AccountContext } from '../account/context'
import { setSession } from '../auth/storage'
import { CalendarPage } from '../pages/CalendarPage'
import { resetViewport, setViewport } from '../test-utils'
import { resetWeatherCache } from './openMeteo'

const berlin = { name: 'Berlin, Germany', latitude: 52.52, longitude: 13.41 }
const account: Account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: berlin }
const forecast = {
  current: { temperature_2m: 14.2, weather_code: 2 },
  hourly: { time: ['2026-10-14T13:00', '2026-10-14T14:00', '2026-10-14T15:00', '2026-10-14T16:00'], temperature_2m: [14, 14, 15, 15], weather_code: [2, 2, 0, 0] },
  daily: { time: ['2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17'], weather_code: [2, 61, 3, 0], temperature_2m_max: [15, 12, 13, 16], temperature_2m_min: [9, 8, 7, 6] },
}
const answer = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response)
let request: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date('2026-10-14T11:10:00Z'))
  setViewport(1440)
  setSession('secret-token', 'family@example.com')
  request = vi.fn(() => answer(forecast))
  vi.stubGlobal('fetch', request)
  vi.spyOn(familyApi, 'list').mockResolvedValue([{ id: 1, name: 'Anna', color: 'coral' }])
  vi.spyOn(calendarApi, 'range').mockResolvedValue([])
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); resetViewport(); resetWeatherCache(); sessionStorage.clear() })

function WithAccount({ initial, children }: { initial: Account; children: ReactNode }) {
  const [current, setAccount] = useState(initial)
  return <AccountContext.Provider value={{ account: current, setAccount, reload: async () => undefined }}>{children}</AccountContext.Provider>
}
const open = (url: string, initial = account) => render(<MemoryRouter initialEntries={[url]}><WithAccount initial={initial}><CalendarPage /></WithAccount></MemoryRouter>)
const panel = () => screen.getByRole('complementary', { name: 'Selected day' })
const later = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

it('requests nothing while the day is open', async () => {
  open('/calendar')
  await screen.findByRole('grid')
  await later(61 * 60000)
  expect(request).not.toHaveBeenCalled()
})

it('shows time, date, current weather, coming hours, three days, and the credit', async () => {
  open('/calendar?day=closed')
  expect(await screen.findByText('Partly cloudy, Berlin, Germany')).toBeInTheDocument()
  expect(within(panel()).getByRole('heading', { name: '13:10' })).toBeInTheDocument()
  expect(panel()).toHaveTextContent('Wednesday, 14 October')
  expect(within(panel()).getAllByRole('listitem').map(item => item.textContent)).toEqual([
    expect.stringContaining('14:00'), expect.stringContaining('16:00'),
    expect.stringContaining('Thu'), expect.stringContaining('Fri'), expect.stringContaining('Sat')])
  expect(screen.getByRole('link', { name: 'Weather data by Open-Meteo.com' })).toHaveAttribute('href', 'https://open-meteo.com/')
  await later(60000)
  expect(within(panel()).getByRole('heading', { name: '13:11' })).toBeInTheDocument()
})

it('moves the date past midnight', async () => {
  vi.setSystemTime(new Date('2026-10-14T21:59:30Z'))
  open('/calendar?day=closed')
  await screen.findByRole('grid')
  expect(panel()).toHaveTextContent('Wednesday, 14 October')
  await later(31000)
  expect(within(panel()).getByRole('heading', { name: '00:00' })).toBeInTheDocument()
  expect(panel()).toHaveTextContent('Thursday, 15 October')
})

it('sends only coordinates and the time zone, without token, cookie, or referrer', async () => {
  open('/calendar?day=closed')
  await screen.findByText(/Partly cloudy, Berlin/)
  const [url, options] = request.mock.calls[0] as [string, RequestInit]
  const sent = new URL(url)
  expect(sent.origin).toBe('https://api.open-meteo.com')
  expect([...sent.searchParams.keys()].sort()).toEqual(['current', 'daily', 'forecast_days', 'hourly', 'latitude', 'longitude', 'timezone'])
  expect(sent.searchParams.get('latitude')).toBe('52.52')
  expect(options).toEqual({ credentials: 'omit', referrerPolicy: 'no-referrer' })
  expect(url).not.toContain('secret-token')
})

it('asks at most every 30 minutes, keeps the last values for two hours, then says it has none', async () => {
  open('/calendar?day=closed')
  await screen.findByText(/Partly cloudy, Berlin/)
  request.mockImplementation(() => Promise.reject(new Error('offline')))
  await later(29 * 60000)
  expect(request).toHaveBeenCalledTimes(1)
  await later(2 * 60000)
  expect(request).toHaveBeenCalledTimes(2)
  expect(screen.getByText(/Partly cloudy, Berlin/)).toBeInTheDocument()
  await later(90 * 60000)
  expect(screen.getByText('The weather is not available.')).toBeInTheDocument()
  expect(screen.getByRole('grid')).toBeInTheDocument()
})

it('shows the time and a note when the service cannot be reached at all', async () => {
  request.mockImplementation(() => Promise.reject(new Error('offline')))
  open('/calendar?day=closed')
  expect(await screen.findByText('The weather is not available.')).toBeInTheDocument()
  expect(within(panel()).getByRole('heading', { name: '13:10' })).toBeInTheDocument()
})

it('searches only on submit, keeps the text without a result, and stores the picked place', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const store = vi.spyOn(accountApi, 'setWeatherPlace').mockResolvedValue(account)
  request.mockImplementation(() => answer({}))
  open('/calendar?day=closed', { ...account, weatherPlace: null })
  await user.click(await screen.findByRole('button', { name: 'Choose a place' }))
  const dialog = screen.getByRole('dialog', { name: 'Weather place' })
  await user.type(within(dialog).getByLabelText('Town or city'), 'Atlantis')
  expect(request).not.toHaveBeenCalled()
  await user.click(within(dialog).getByRole('button', { name: 'Search' }))
  expect(await within(dialog).findByText('No place was found.')).toBeInTheDocument()
  expect(within(dialog).getByLabelText('Town or city')).toHaveValue('Atlantis')

  request.mockImplementation((url: string) => answer(url.includes('geocoding')
    ? { results: [{ id: 1, name: 'Berlin', latitude: 52.52437, longitude: 13.41053, admin1: 'State of Berlin', country: 'Germany' }] } : forecast))
  await user.clear(within(dialog).getByLabelText('Town or city'))
  await user.type(within(dialog).getByLabelText('Town or city'), 'Berlin{Enter}')
  await user.click(await within(dialog).findByRole('button', { name: /Berlin State of Berlin, Germany/ }))
  expect(store).toHaveBeenCalledWith({ name: 'Berlin, Germany', latitude: 52.52437, longitude: 13.41053 })
  expect(await screen.findByText('Partly cloudy, Berlin, Germany')).toBeInTheDocument()
})
