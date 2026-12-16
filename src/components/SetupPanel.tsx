import { useMemo, useState } from 'react'
import { ALL_COMBOS, CASES, NUMBERS, comboKey } from '../data/cases'
import type { CaseId, CaseSelection, NumberId, SessionConfig, Settings } from '../types'

const LIMIT_OPTIONS = [5, 10, 20, 30] as const

interface Props {
  title: string
  mode: 'endings' | 'cases'
  tipDescription?: string
  initial: Settings
  onStart: (config: SessionConfig) => void
  onCancel: () => void
}

export function SetupPanel({
  title,
  mode,
  tipDescription,
  initial,
  onStart,
  onCancel,
}: Props) {
  const [combos, setCombos] = useState<CaseSelection[]>(initial.enabledCombos)
  const [cases, setCases] = useState<CaseId[]>(initial.enabledCases)
  const [limit, setLimit] = useState<number | null>(initial.questionLimit)
  const [showTips, setShowTips] = useState(initial.showTips)

  const comboCount = combos.length
  const caseCount = cases.length

  const canStart = useMemo(() => {
    if (mode === 'endings') return comboCount >= 1
    return caseCount >= 2
  }, [mode, comboCount, caseCount])

  function toggleCombo(combo: CaseSelection) {
    const key = comboKey(combo)
    setCombos((prev) => {
      const exists = prev.some((c) => comboKey(c) === key)
      if (exists) {
        const next = prev.filter((c) => comboKey(c) !== key)
        return next.length === 0 ? prev : next
      }
      return [...prev, combo]
    })
  }

  function toggleCase(id: CaseId) {
    setCases((prev) => {
      const exists = prev.includes(id)
      if (exists) {
        const next = prev.filter((c) => c !== id)
        return next.length === 0 ? prev : next
      }
      return [...prev, id]
    })
  }

  function isComboOn(combo: CaseSelection) {
    return combos.some((c) => comboKey(c) === comboKey(combo))
  }

  function start() {
    if (!canStart) return
    onStart({
      enabledCombos: combos,
      enabledCases: cases,
      questionLimit: limit,
      showTips,
    })
  }

  return (
    <div className="setup">
      <header className="setup__header">
        <p className="eyebrow">Runde einrichten</p>
        <h1>{title}</h1>
      </header>

      {mode === 'endings' ? (
        <section className="setup-block">
          <div className="setup-block__head">
            <h2>Fälle</h2>
            <div className="text-actions">
              <button type="button" className="text-btn" onClick={() => setCombos([...ALL_COMBOS])}>
                Alle
              </button>
              <button
                type="button"
                className="text-btn"
                onClick={() => setCombos([ALL_COMBOS.find((c) => c.caseId === 'genitive' && c.number === 'singular')!])}
              >
                Minimal
              </button>
            </div>
          </div>
          <div className="case-grid">
            <div className="case-grid__corner" />
            {NUMBERS.map((n) => (
              <div key={n.id} className="case-grid__colhead">
                {n.nameDe}
              </div>
            ))}
            {CASES.map((c) => (
              <CaseRow
                key={c.id}
                caseId={c.id}
                name={c.nameDe}
                isOn={isComboOn}
                onToggle={toggleCombo}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="setup-block">
          <div className="setup-block__head">
            <h2>Fälle</h2>
            <div className="text-actions">
              <button
                type="button"
                className="text-btn"
                onClick={() => setCases(CASES.map((c) => c.id))}
              >
                Alle
              </button>
            </div>
          </div>
          <p className="muted small">Mindestens zwei Fälle nötig.</p>
          <div className="chip-row">
            {CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chip-btn ${cases.includes(c.id) ? 'is-on' : ''}`}
                onClick={() => toggleCase(c.id)}
              >
                {c.nameDe}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="setup-block">
        <h2>Fragen</h2>
        <div className="chip-row">
          {LIMIT_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              className={`chip-btn ${limit === n ? 'is-on' : ''}`}
              onClick={() => setLimit(n)}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            className={`chip-btn ${limit === null ? 'is-on' : ''}`}
            onClick={() => setLimit(null)}
          >
            Endlos
          </button>
        </div>
      </section>

      <section className="setup-block">
        <label className={`tip-toggle ${showTips ? 'is-on' : ''}`}>
          <input
            type="checkbox"
            checked={showTips}
            onChange={(e) => setShowTips(e.target.checked)}
          />
          <span>
            <strong>Zusätzliche Tipps</strong>
            <small>
              {tipDescription ??
                (mode === 'endings'
                  ? 'Geschlecht, Belebtheit, Stammtyp anzeigen'
                  : 'Kontexthinweis ohne den Fall zu nennen')}
            </small>
          </span>
        </label>
      </section>

      <footer className="setup__footer">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Zurück
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!canStart}
          onClick={start}
        >
          Start
        </button>
      </footer>
    </div>
  )
}

function CaseRow({
  caseId,
  name,
  isOn,
  onToggle,
}: {
  caseId: CaseId
  name: string
  isOn: (c: CaseSelection) => boolean
  onToggle: (c: CaseSelection) => void
}) {
  return (
    <>
      <div className="case-grid__rowhead">{name}</div>
      {NUMBERS.map((n) => {
        const combo = { caseId, number: n.id as NumberId }
        const on = isOn(combo)
        return (
          <button
            key={n.id}
            type="button"
            className={`case-toggle ${on ? 'is-on' : ''}`}
            aria-pressed={on}
            onClick={() => onToggle(combo)}
          >
            {on ? '✓' : ''}
          </button>
        )
      })}
    </>
  )
}
