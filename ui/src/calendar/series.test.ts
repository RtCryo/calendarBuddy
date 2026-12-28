import { describe, expect, it } from 'vitest'
import type { Appointment, AppointmentInput } from '../api/calendar'
import { applyToSeries } from './series'

type Case = { name: string; series: AppointmentInput; original: AppointmentInput; draft: AppointmentInput; expected: AppointmentInput }

// The cases the API's SeriesEditTest runs, so both implementations give the same results. A glob keeps
// the image build, which sees only ui/, independent of the file outside it.
const files = import.meta.glob<Case[]>('../../../shared/series-cases.json', { eager: true, import: 'default' })
const cases = Object.values(files).flat()

describe('shared series cases', () => {
  it('finds the shared cases', () => expect(cases.length).toBeGreaterThan(0))

  it.each(cases)('$name', ({ series, original, draft, expected }) => {
    const stored = { ...series, version: 3 } as unknown as Appointment
    expect(applyToSeries(stored, series, original, draft)).toEqual({ ...expected, version: 3 })
  })
})
