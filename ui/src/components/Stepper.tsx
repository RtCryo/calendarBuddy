import type { ReactNode } from 'react'
import { IconButton } from './IconButton'
import { NextIcon, PreviousIcon } from './Icons'

/** Previous and next as one segmented control, with an optional part such as Today between them. */
export function Stepper({ label, previousLabel, nextLabel, onPrevious, onNext, children }: {
  label: string; previousLabel: string; nextLabel: string
  onPrevious: () => void; onNext: () => void
  children?: ReactNode
}) {
  return <div className="stepper" role="group" aria-label={label}>
    <IconButton label={previousLabel} icon={<PreviousIcon />} onClick={onPrevious} />
    {children}
    <IconButton label={nextLabel} icon={<NextIcon />} onClick={onNext} />
  </div>
}
