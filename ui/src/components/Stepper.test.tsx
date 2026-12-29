import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Stepper } from './Stepper'

afterEach(cleanup)

it('is a named group of previous, the middle part, and next, each with its own handler', async () => {
  const previous = vi.fn()
  const middle = vi.fn()
  const next = vi.fn()
  render(<Stepper label="Period" previousLabel="Previous period" nextLabel="Next period" onPrevious={previous} onNext={next}>
    <button type="button" onClick={middle}>Today</button>
  </Stepper>)

  const buttons = within(screen.getByRole('group', { name: 'Period' })).getAllByRole('button')
  expect(buttons.map(button => button.getAttribute('aria-label') ?? button.textContent)).toEqual(['Previous period', 'Today', 'Next period'])
  for (const button of buttons) await userEvent.click(button)
  expect([previous, middle, next].map(handler => handler.mock.calls.length)).toEqual([1, 1, 1])
})
