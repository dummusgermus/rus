import { useEffect, type RefObject } from 'react'

function nearestVerticalScroller(from: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = from.parentElement
  while (node) {
    const { overflowY } = getComputedStyle(node)
    const canY =
      overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay'
    if (canY && node.scrollHeight > node.clientHeight + 1) {
      return node
    }
    node = node.parentElement
  }
  return null
}

/** Let table wraps scroll sideways, but pass vertical swipes to the page/sheet. */
export function bindTableScrollPassThrough(root: HTMLElement | null) {
  if (!root) return () => {}

  const wraps = [...root.querySelectorAll<HTMLElement>('.table-wrap')]
  const cleanups: Array<() => void> = []

  for (const el of wraps) {
    let startX = 0
    let startY = 0
    let lastY = 0
    let mode: 'undecided' | 'x' | 'y' = 'undecided'
    let scroller: HTMLElement | null = null

    const reset = () => {
      mode = 'undecided'
      scroller = null
      el.style.removeProperty('overflow-x')
    }

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (!t) return
      startX = t.clientX
      startY = t.clientY
      lastY = t.clientY
      mode = 'undecided'
      el.style.removeProperty('overflow-x')
    }

    const onMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (!t) return

      if (mode === 'undecided') {
        const dx = Math.abs(t.clientX - startX)
        const dy = Math.abs(t.clientY - startY)
        if (dx < 12 && dy < 12) return
        mode = dy > dx ? 'y' : 'x'
        if (mode === 'y') {
          // Drop horizontal scrollport so the gesture isn't trapped.
          el.style.overflowX = 'hidden'
          scroller = nearestVerticalScroller(el)
        }
      }

      if (mode === 'y') {
        const dy = t.clientY - lastY
        lastY = t.clientY
        if (scroller) scroller.scrollTop -= dy
        else window.scrollBy(0, -dy)
        e.preventDefault()
      }
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', reset, { passive: true })
    el.addEventListener('touchcancel', reset, { passive: true })

    cleanups.push(() => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', reset)
      el.removeEventListener('touchcancel', reset)
      reset()
    })
  }

  return () => cleanups.forEach((fn) => fn())
}

export function useTableScrollPassThrough(
  rootRef: RefObject<HTMLElement | null>,
  deps: unknown[] = [],
) {
  useEffect(() => {
    return bindTableScrollPassThrough(rootRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- caller passes table-relevant deps
  }, deps)
}
