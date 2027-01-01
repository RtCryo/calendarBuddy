import { expect, it } from 'vitest'
import type { Appointment, Member } from '../api/calendar'
import { en } from '../i18n/en'
import { appearance, eventName, memberFill } from './appearance'

const family: Member[] = [{ id: 1, name: 'Anna', color: 'indigo' }, { id: 2, name: 'Ben', color: 'teal' },
  { id: 3, name: 'Leo', color: 'amber' }, { id: 4, name: 'Mia', color: 'teal' }]
const [indigo, teal, amber, coral, graphite] = ['#4f46b8', '#116653', '#895500', '#ad3d2d', '#1e2a4a']
const colorsOf = (participantIds: number[], members = family, generalColor = 'coral') => appearance({ participantIds } as Appointment, members, generalColor).colors

it('takes the distinct colors of the participants in the family\'s order', () => {
  expect(colorsOf([1])).toEqual([indigo])
  expect(colorsOf([3, 1])).toEqual([indigo, amber])
  expect(colorsOf([4, 2])).toEqual([teal])
  expect(colorsOf([4, 3, 2, 1])).toEqual([indigo, teal, amber])
})

it('gives a general appointment the family\'s color for these, and graphite to one of unknown participants', () => {
  expect(colorsOf([])).toEqual([coral])
  expect(colorsOf([], [])).toEqual([coral])
  expect(colorsOf([], family, 'graphite')).toEqual([graphite])
  expect(colorsOf([99])).toEqual([graphite])
  const general = (ids: number[]) => appearance({ participantIds: ids } as Appointment, family, 'coral').general
  expect([general([]), general([99]), general([1]), general([1, 2, 3, 4])]).toEqual([true, false, false, false])
})

it('says in the name of an appointment that it is general, but not of one with unknown participants', () => {
  const name = (participantIds: number[]) => eventName({ title: 'Chimney sweep', allDay: true, startDate: '2026-10-15', endDate: '2026-10-15',
    participantIds, recurring: true } as Appointment, '2026-10-15', family, en)
  expect(name([])).toMatch(/Chimney sweep, general, repeats$/)
  expect(name([99])).toMatch(/Chimney sweep, repeats$/)
  expect(name([1])).toMatch(/Chimney sweep, with Anna, repeats$/)
})

it('counts everyone only in a family of more than two', () => {
  const everyone = (ids: number[], members: Member[]) => appearance({ participantIds: ids } as Appointment, members, 'graphite').everyone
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
