import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { IconButton } from './IconButton'
import { TrashIcon } from './Icons'

afterEach(cleanup)

it('names the action for assistive technology and as a tooltip', async () => {
  const click = vi.fn()
  render(<IconButton label="Delete" icon={<TrashIcon />} onClick={click} />)
  const button = screen.getByRole('button', { name: 'Delete' })
  expect(button).toHaveAttribute('title', 'Delete')
  expect(button).toHaveAttribute('type', 'button')
  expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  await userEvent.click(button)
  expect(click).toHaveBeenCalledOnce()
})

it('does nothing while disabled', async () => {
  const click = vi.fn()
  render(<IconButton label="Delete" icon={<TrashIcon />} disabled onClick={click} />)
  const button = screen.getByRole('button', { name: 'Delete' })
  expect(button).toBeDisabled()
  await userEvent.click(button)
  expect(click).not.toHaveBeenCalled()
})
