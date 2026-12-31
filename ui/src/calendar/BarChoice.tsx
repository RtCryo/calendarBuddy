import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CheckIcon } from '../components/Icons'

export type Option = { key: string; content: ReactNode; selected: boolean; choose: () => void }

/**
 * A button of the bar that opens its choices above it. It closes after a choice, a press outside,
 * or Escape, and is no step in the history.
 */
export function BarChoice({ label, groupLabel, className, children, options }: {
  label: string; groupLabel: string; className: string; children: ReactNode; options: Option[]
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
    const outside = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside, true)
    return () => document.removeEventListener('pointerdown', outside, true)
  }, [open])
  const close = () => { setOpen(false); button.current?.focus() }
  return <div ref={root} className="bar-choice" onKeyDown={event => {
    if (open && event.key === 'Escape') { event.stopPropagation(); close() }
  }}>
    <button ref={button} type="button" className={`bar-button ${className}`} aria-label={label} title={label}
      aria-expanded={open} onClick={() => setOpen(!open)}>{children}</button>
    {open && <div className="bar-options" role="group" aria-label={groupLabel}>
      {options.map(option => <button key={option.key} type="button" aria-pressed={option.selected}
        onClick={() => { option.choose(); close() }}>
        {option.content}{option.selected && <CheckIcon />}</button>)}
    </div>}
  </div>
}
