import { useEffect, useRef, type ReactNode } from 'react'

const focusable = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Modal dialog shared by the member and appointment editors. It traps Tab, closes on Escape,
 * and returns focus to the opener (or to the page heading when the opener no longer exists).
 */
export function Dialog({ labelledBy, onClose, onBackdrop, className = '', backdropClassName = '', layer = false, children }: {
  labelledBy: string; onClose: () => void; className?: string; children: ReactNode
  /** Given by a dialog that only shows something: a press beside the card. */
  onBackdrop?: () => void
  backdropClassName?: string
  /** A sheet or menu that the page may close by itself, unlike a dialog that waits for an answer. */
  layer?: boolean
}) {
  // A selection dragged out of the card ends on the backdrop, but did not start there.
  const pressedOutside = useRef(false)
  const card = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(document.activeElement as HTMLElement | null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })

  useEffect(() => {
    const node = card.current
    const origin = opener.current
    if (node && !node.contains(document.activeElement)) (node.querySelector<HTMLElement>('[autofocus],input,select,textarea') ?? node).focus()
    return () => {
      setTimeout(() => {
        // Still there: React only ran the effect again, so the dialog keeps the focus.
        if (node?.isConnected) return
        // Something that covers the page, such as the idle screen, keeps the focus it has taken.
        const target = origin?.isConnected ? origin : document.querySelector<HTMLElement>('[data-focus-fallback]')
        if (!target?.closest('[inert]')) target?.focus()
      }, 0)
    }
  }, [])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') { event.stopPropagation(); close.current(); return }
    if (event.key !== 'Tab' || !card.current) return
    const items = Array.from(card.current.querySelectorAll<HTMLElement>(focusable))
    if (items.length === 0) { event.preventDefault(); return }
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === card.current)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return <div className={`dialog-backdrop ${backdropClassName}`.trim()} onKeyDown={onKeyDown}
    onPointerDown={event => { pressedOutside.current = event.target === event.currentTarget }}
    onClick={event => { if (pressedOutside.current && event.target === event.currentTarget) onBackdrop?.() }}>
    <section ref={card} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} data-layer={layer || undefined} className={`dialog-card ${className}`.trim()}>
      {children}
    </section>
  </div>
}
