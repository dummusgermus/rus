import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { RulesContent } from './RulesContent'

export function RulesPeek() {
  const [open, setOpen] = useState(false)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSlot(document.getElementById('topbar-rules-slot'))
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  function scrollToSection(sectionId: string) {
    const el = bodyRef.current?.querySelector(`#rules-peek-${sectionId}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const trigger = (
    <button
      type="button"
      className="rules-topbar-btn"
      onClick={() => setOpen(true)}
      aria-label="Regeln nachschlagen"
      title="Regeln"
    >
      <svg className="rules-topbar-btn__icon" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M9 21h6v-1.5H9V21Zm3-19a7 7 0 0 0-4 12.75V17a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 17v-2.25A7 7 0 0 0 12 2Zm2.5 11.9-.5.3V17h-4v-2.8l-.5-.3A5.5 5.5 0 1 1 14.5 13.9Z"
        />
      </svg>
      <span className="rules-topbar-btn__label">Regeln</span>
    </button>
  )

  return (
    <>
      {slot ? createPortal(trigger, slot) : null}

      {open && (
        <div
          className="rules-peek-backdrop"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="rules-peek"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rules-peek-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="rules-peek__header">
              <div>
                <p className="eyebrow">Nachschlagen</p>
                <h2 id="rules-peek-title">Tabellen</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Schließen"
              >
                ✕
              </button>
            </header>
            <div className="rules-peek__body" ref={bodyRef}>
              <RulesContent
                idPrefix="rules-peek-"
                onNavigateSection={scrollToSection}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
