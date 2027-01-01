import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

const DISTANCE = 56

/**
 * A finger moved sideways over the element shows the next (1) or previous (-1) period. The stylesheet
 * leaves only vertical panning to the browser there. When `shown` changes after it, the content slides in.
 */
export function useSwipe(node: RefObject<HTMLElement | null>, active: boolean, shown: string, onSwipe: (direction: number) => void) {
  const run = useRef(onSwipe)
  const from = useRef(0)
  useEffect(() => { run.current = onSwipe })

  useEffect(() => {
    const element = node.current
    if (!element || !active) return
    let start: { id: number; x: number; y: number } | null = null
    const down = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return
      // A second finger is no swipe.
      start = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null
    }
    const up = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return
      const x = event.clientX - start.x
      const y = event.clientY - start.y
      start = null
      if (Math.abs(x) < DISTANCE || Math.abs(x) < 2 * Math.abs(y)) return
      from.current = x < 0 ? 1 : -1
      run.current(from.current)
    }
    const cancel = () => { start = null }
    element.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    return () => {
      element.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
    }
  }, [node, active])

  useLayoutEffect(() => {
    const direction = from.current
    from.current = 0
    if (!direction || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    node.current?.animate?.([{ transform: `translateX(${direction * 48}px)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }],
      { duration: 200, easing: 'ease-out' })
  }, [node, shown])
}
