import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Appointment } from '../api/calendar'
import { dateParts, dateRangeLabel, dayMonth, fullDate, monthShort, relativeDay, shortDate, weekdayShort } from '../calendar/dates'
import { de } from './de'
import { en } from './en'
import { getLanguage, restoreLanguage, setLanguage, useTexts } from './language'

const browser = (language: string) => vi.spyOn(navigator, 'language', 'get').mockReturnValue(language)
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); act(() => setLanguage('en')); localStorage.clear() })

it('is English by default, also in a German browser, and for an unknown or missing language', () => {
  browser('de-DE')
  restoreLanguage()
  expect(getLanguage()).toBe('en')
  for (const value of ['fr', undefined]) {
    setLanguage('de')
    setLanguage(value)
    expect(getLanguage()).toBe('en')
  }
  localStorage.setItem('calendarbuddy.language', 'fr')
  restoreLanguage()
  expect(getLanguage()).toBe('en')
})

it('marks the page, remembers the language, and changes the texts of whoever reads them', () => {
  const { result } = renderHook(useTexts)
  expect(result.current).toBe(en)
  act(() => setLanguage('de'))
  expect(result.current).toBe(de)
  expect(document.documentElement.lang).toBe('de')
  expect(localStorage.getItem('calendarbuddy.language')).toBe('de')
  act(() => setLanguage('en'))
  expect(document.documentElement.lang).toBe('en')
  localStorage.setItem('calendarbuddy.language', 'de')
  act(restoreLanguage)
  expect(result.current).toBe(de)
})

it('works when the browser stores nothing', () => {
  for (const method of ['getItem', 'setItem'] as const)
    vi.spyOn(Storage.prototype, method).mockImplementation(() => { throw new Error('blocked') })
  restoreLanguage()
  expect(getLanguage()).toBe('en')
  setLanguage('de')
  expect(getLanguage()).toBe('de')
})

const day = '2026-11-03'
const timed = (start: string, end: string) => ({ allDay: false, startAt: `${start}:00+01:00`, endAt: `${end}:00+01:00` }) as Appointment
const days = (from: string, to: string) => ({ allDay: true, startDate: from, endDate: to }) as Appointment
const periods = (t: typeof en) => [['2026-10-12', '2026-10-18'], ['2026-09-28', '2026-10-04'], ['2026-12-28', '2027-01-03']]
  .flatMap(([from, to]) => [false, true].map(narrow => t.dates.period(dateParts(from), dateParts(to), narrow)))

it('writes English dates in a German browser', () => {
  browser('de-DE')
  expect([fullDate(day, en), shortDate(day, en), dayMonth(day, en), weekdayShort(day, en), monthShort(day, en), en.dates.monthYear(dateParts(day))])
    .toEqual(['Tuesday, 3 November 2026', 'Tue, 3 November', '3 November', 'Tue', 'Nov', 'November 2026'])
  expect(['10', '11', '09', '14', '04'].map(date => relativeDay(`2026-11-${date}`, '2026-11-10', en)))
    .toEqual(['Today', 'Tomorrow', 'Yesterday', 'In 4 days', '6 days ago'])
  expect(dateRangeLabel(days(day, day), en)).toBe('Tuesday, 3 November 2026, all day')
  expect(dateRangeLabel(days(day, '2026-11-04'), en)).toBe('Tuesday, 3 November 2026 to Wednesday, 4 November 2026, all day')
  expect(dateRangeLabel(timed(`${day}T10:00`, `${day}T11:00`), en)).toBe('Tuesday, 3 November 2026, 10:00–11:00')
  expect(dateRangeLabel(timed(`${day}T22:00`, '2026-11-04T01:00'), en)).toBe('Tuesday, 3 November 2026 22:00 to Wednesday, 4 November 01:00')
  expect(periods(en)).toEqual(['12–18 October 2026', '12–18 Oct 2026', '28 September – 4 October 2026', '28 Sept – 4 Oct 2026',
    '28 December 2026 – 3 January 2027', '28 Dec 2026 – 3 Jan 2027'])
})

it('writes German dates in an English browser', () => {
  browser('en-US')
  expect([fullDate(day, de), shortDate(day, de), dayMonth(day, de), weekdayShort(day, de), monthShort('2026-03-01', de), de.dates.monthYear(dateParts(day))])
    .toEqual(['Dienstag, 3. November 2026', 'Di, 3. November', '3. November', 'Di', 'Mär', 'November 2026'])
  expect(['10', '11', '09', '14', '04'].map(date => relativeDay(`2026-11-${date}`, '2026-11-10', de)))
    .toEqual(['Heute', 'Morgen', 'Gestern', 'In 4 Tagen', 'Vor 6 Tagen'])
  expect(dateRangeLabel(days(day, day), de)).toBe('Dienstag, 3. November 2026, ganztägig')
  expect(dateRangeLabel(days(day, '2026-11-04'), de)).toBe('Dienstag, 3. November 2026 bis Mittwoch, 4. November 2026, ganztägig')
  expect(dateRangeLabel(timed(`${day}T10:00`, `${day}T11:00`), de)).toBe('Dienstag, 3. November 2026, 10:00–11:00')
  expect(dateRangeLabel(timed(`${day}T22:00`, '2026-11-04T01:00'), de)).toBe('Dienstag, 3. November 2026, 22:00 bis Mittwoch, 4. November, 01:00')
  expect(periods(de)).toEqual(['12.–18. Oktober 2026', '12.–18. Okt 2026', '28. September – 4. Oktober 2026', '28. Sep – 4. Okt 2026',
    '28. Dezember 2026 – 3. Januar 2027', '28. Dez 2026 – 3. Jan 2027'])
})
