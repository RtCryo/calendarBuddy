import { expect, it } from 'vitest'
import { temperatureBars, temperaturesOn, type Forecast } from './openMeteo'

const forecast = (lowest: (number | null)[], highest: (number | null)[]) => ({
  daily: { time: ['2026-10-14', '2026-10-15'], weather_code: [0, 0], temperature_2m_min: lowest, temperature_2m_max: highest },
}) as Forecast

it('finds a day\'s temperatures by date, also in a forecast loaded before midnight', () => {
  const loaded = forecast([9, 8], [15, 12])
  expect(temperaturesOn(loaded, '2026-10-14')).toEqual({ lowest: 9, highest: 15 })
  expect(temperaturesOn(loaded, '2026-10-15')).toEqual({ lowest: 8, highest: 12 })
})

it('leaves out a missing value or day', () => {
  expect(temperaturesOn(forecast([null, 8], [15, 12]), '2026-10-14')).toEqual({ lowest: undefined, highest: 15 })
  expect(temperaturesOn(forecast([9, 8], [15, 12]), '2026-10-16')).toEqual({ lowest: undefined, highest: undefined })
})

it('puts the bars on a scale common to the days', () => {
  const bars = temperatureBars([{ lowest: 6, highest: 9 }, { lowest: 3, highest: 7 }, { lowest: 2, highest: 5 }])
  expect(bars.map(bar => [Math.round(bar!.start), Math.round(bar!.end)])).toEqual([[57, 100], [14, 71], [0, 43]])
})

it('gives full bars for a constant temperature and none for an incomplete day', () => {
  expect(temperatureBars([{ lowest: 4, highest: 4 }, { lowest: 4, highest: 4 }])).toEqual([{ start: 0, end: 100 }, { start: 0, end: 100 }])
  expect(temperatureBars([{ highest: 9 }, { lowest: 1, highest: 5 }])).toEqual([null, { start: 0, end: 50 }])
  expect(temperatureBars([{}])).toEqual([null])
})
