/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// jsdom applies no stylesheet, so the rules that only CSS carries are read from the source.
const css = readFileSync('src/index.css', 'utf8')

it('sets the voice button\'s distances and reserve and keeps the ends of scrolling areas free', () => {
  expect(css).toContain('--homebuddy-voice-right:56px; --homebuddy-voice-bottom:38px; --homebuddy-voice-space:0px')
  expect(css).toContain('--homebuddy-voice-right:18px; --homebuddy-voice-bottom:28px; --homebuddy-voice-space:0px')
  expect(css).toMatch(/\.main-content \{[^}]*padding:[^;}]* 88px/)
  expect(css).toMatch(/\.panel-scroll \{[^}]*padding:[^;}]* 88px/)
  expect(css).toMatch(/\.flow-panel \.flow-body \{[^}]*padding:[^;}]* 88px/)
})

it('lets the faded close button ignore pointers until it is hovered or focused', () => {
  expect(css).toContain('.day-close.faded { opacity:0; pointer-events:none; }')
  expect(css).toContain('.day-close.faded:hover,.day-close.faded:focus-visible { opacity:1; pointer-events:auto; }')
})

it('draws every appointment from its fill, darkens the passed share, and outlines an ended one', () => {
  const rule = (selector: string) => css.split('\n').find(line => line.startsWith(`${selector} {`))
  expect(rule('.appointment')).toMatch(/background-image:var\(--shade,none\),var\(--passed,none\),var\(--fill\);.*color:white/)
  expect(rule('.appointment.running')).toContain('--passed:linear-gradient(90deg,rgb(0 0 0 / 25%) var(--elapsed),transparent var(--elapsed))')
  expect(rule('.appointment.over')).toMatch(/var\(--outline\); background-clip:padding-box,border-box/)
  expect(rule('.appointment:hover')).toContain('--shade:')
  expect(rule('.appointment.over:hover')).toContain('--paper:')
  expect(rule('.block')).toContain('box-shadow:0 0 0 1px white')
  expect(rule('.appointment:focus-visible')).toContain('box-shadow:0 0 0 2px white')
  expect(rule('.week-wrap .appointment:focus-visible')).toContain('outline-offset:-3px; box-shadow:inset 0 0 0 4px white')
})
