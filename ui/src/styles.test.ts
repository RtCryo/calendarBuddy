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

it('gives smaller windows the least row heights, titles without times when narrow, and the voice button its place', () => {
  expect(css).toContain('.compact-page .month-grid { min-height:418px; grid-template-rows:26px 64px 64px minmax(88px,1.2fr) repeat(2,minmax(88px,1fr)); }')
  expect(css).toContain('.compact-page .month-grid { min-height:466px; grid-template-rows:26px repeat(5,minmax(88px,1fr)); }')
  expect(css).toContain('.compact-page .month-grid { min-height:274px; grid-template-rows:26px repeat(5,minmax(48px,1fr)); padding:4px; }')
  expect(css).toContain('@media (max-width:769px) { .compact-page .month-grid .entry-time { display:none; } }')
  expect(css).toContain('.app-shell:has(.compact-page) { --homebuddy-voice-right:16px; --homebuddy-voice-bottom:8px; }')
})
