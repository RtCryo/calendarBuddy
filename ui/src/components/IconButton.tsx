import type { ComponentProps, ReactNode } from 'react'

/** An icon-only action: the label is its tooltip and its accessible name; the target is 44 px. */
export function IconButton({ label, icon, className = '', ...rest }:
  Omit<ComponentProps<'button'>, 'children' | 'aria-label' | 'title'> & { label: string; icon: ReactNode }) {
  return <button type="button" {...rest} className={`icon-button ${className}`.trim()} aria-label={label} title={label}>{icon}</button>
}
