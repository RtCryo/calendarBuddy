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
