import { useEffect, useRef, useState } from 'react'
import { RulesContent } from './RulesContent'

export function RulesPeek() {
  const [open, setOpen] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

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

  return (
    <>
      <button
        type="button"
        className="rules-fab"
        onClick={() => setOpen(true)}
        aria-label="Regeln nachschlagen"
      >
        <span className="rules-fab__icon" aria-hidden>
          ≡
        </span>
        <span className="rules-fab__label">Regeln</span>
      </button>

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
            <footer className="rules-peek__footer">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setOpen(false)}
              >
                Zurück zur Übung
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
