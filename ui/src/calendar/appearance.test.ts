import { expect, it } from 'vitest'
import type { Appointment, Member } from '../api/calendar'
import { appearance, memberFill } from './appearance'

const family: Member[] = [{ id: 1, name: 'Anna', color: 'indigo' }, { id: 2, name: 'Ben', color: 'teal' },
  { id: 3, name: 'Leo', color: 'amber' }, { id: 4, name: 'Mia', color: 'teal' }]
const [indigo, teal, amber] = ['#4f46b8', '#116653', '#895500']
const colorsOf = (participantIds: number[], members = family) => appearance({ participantIds } as Appointment, members).colors

it('takes the distinct colors of the participants in the family\'s order', () => {
  expect(colorsOf([1])).toEqual([indigo])
  expect(colorsOf([3, 1])).toEqual([indigo, amber])
  expect(colorsOf([4, 2])).toEqual([teal])
  expect(colorsOf([4, 3, 2, 1])).toEqual([indigo, teal, amber])
})

it('has a neutral color without a known participant', () => {
  expect(colorsOf([])).toEqual(['var(--color-text-strong)'])
  expect(colorsOf([99])).toEqual(['var(--color-text-strong)'])
})

it('counts everyone only in a family of more than two', () => {
  const everyone = (ids: number[], members: Member[]) => appearance({ participantIds: ids } as Appointment, members).everyone
  expect(everyone([1, 2, 3, 4], family)).toBe(true)
  expect(everyone([1, 2, 3], family)).toBe(false)
  expect(everyone([1, 2], family.slice(0, 2))).toBe(false)
})

it('fills with one color without a division', () => {
  expect(memberFill([indigo])).toEqual({
    '--fill': `linear-gradient(115deg, ${indigo} 0% 100%)`, '--outline': `linear-gradient(90deg, ${indigo} 0% 100%)` })
})

it('divides the fill by white lines and the outline without them', () => {
  expect(memberFill([indigo, teal])).toEqual({
    '--fill': `linear-gradient(115deg, ${indigo} 0% calc(50% - 0.5px), white calc(50% - 0.5px) calc(50% + 0.5px), ${teal} calc(50% + 0.5px) 100%)`,
    '--outline': `linear-gradient(90deg, ${indigo} 0% 50%, ${teal} 50% 100%)` })
})

it('gives four colors equal parts', () => {
  const fill = memberFill([indigo, teal, amber, '#46556c']) as Record<string, string>
  expect(fill['--fill'].match(/white/g)).toHaveLength(3)
  expect(fill['--outline']).toBe(`linear-gradient(90deg, ${indigo} 0% 25%, ${teal} 25% 50%, ${amber} 50% 75%, #46556c 75% 100%)`)
})
