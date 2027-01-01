import type { AppointmentInput } from '../api/calendar'
import type { Texts } from '../i18n/en'
import { add, parse } from './dates'

/** Which message each field shows. The text is looked up while rendering, so it follows the language. */
export type Errors = Partial<Record<'title' | 'start' | 'end' | 'interval' | 'weekdays' | 'until' | 'count', keyof Texts['validation']>>

const MINUTE = 60000
/** A local date-time with both its date and its time. */
const complete = (value: string | null): value is string => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value ?? '')

/** Mirrors the API rules so obvious mistakes never reach the server. */
export function validate(draft: AppointmentInput): Errors {
  const errors: Errors = {}
  if (!draft.title.trim()) errors.title = 'title'

  let startDay = ''
  if (draft.allDay) {
    if (!draft.startDate) errors.start = 'startDate'
    if (!draft.endDate) errors.end = 'endDate'
    if (draft.startDate && draft.endDate) {
      startDay = draft.startDate
      if (draft.endDate < draft.startDate) errors.end = 'endDateBeforeStart'
      else if (draft.endDate > add(draft.startDate, 30)) errors.end = 'tooLong'
    }
  } else {
    if (!complete(draft.startAt)) errors.start = 'start'
    if (!complete(draft.endAt)) errors.end = 'end'
    if (complete(draft.startAt) && complete(draft.endAt)) {
      startDay = draft.startAt.slice(0, 10)
      const span = (Date.parse(`${draft.endAt}:00Z`) - Date.parse(`${draft.startAt}:00Z`)) / MINUTE
      if (span < 0) errors.end = 'endBeforeStart'
      else if (span > 31 * 24 * 60) errors.end = 'tooLong'
    }
  }

  const rule = draft.recurrence
  if (rule) {
    if (!Number.isInteger(rule.interval) || rule.interval < 1 || rule.interval > 99) errors.interval = 'interval'
    if (rule.frequency === 'WEEKLY' && rule.weekdays.length === 0) errors.weekdays = 'weekdays'
    if (rule.until !== null) {
      if (!rule.until || Number.isNaN(parse(rule.until).getTime())) errors.until = 'until'
      else if (startDay && rule.until < startDay) errors.until = 'untilBeforeStart'
    }
    if (rule.count !== null && (!Number.isInteger(rule.count) || rule.count < 1 || rule.count > 730)) errors.count = 'count'
  }
  return errors
}
