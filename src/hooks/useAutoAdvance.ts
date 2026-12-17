import { useEffect, useRef } from 'react'

/** After a correct answer, briefly show feedback then continue. */
export const CORRECT_ADVANCE_MS = 700

export function useAutoAdvance(shouldAdvance: boolean, onAdvance: () => void) {
  const cb = useRef(onAdvance)
  cb.current = onAdvance

  useEffect(() => {
    if (!shouldAdvance) return
    const id = window.setTimeout(() => cb.current(), CORRECT_ADVANCE_MS)
    return () => window.clearTimeout(id)
  }, [shouldAdvance])
}
