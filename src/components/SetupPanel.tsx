import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ALL_COMBOS, CASES, NUMBERS, comboKey } from '../data/cases'
import type {
  AnswerMode,
  CaseId,
  CaseSelection,
  FreqPoolId,
  NumberId,
  SessionConfig,
  Settings,
} from '../types'

const LIMIT_OPTIONS = [5, 10, 20, 30] as const

interface Props {
  title: string
  mode: 'endings' | 'cases' | 'verbs' | 'pronouns'
  tipDescription?: string
  /** Show dictionary form / frequency options (declension drills) */
  showLexiconOptions?: boolean
  /** Allow "Nur Endung" answer mode (default true for ending drills) */
  allowEndingMode?: boolean
  initial: Settings
  onStart: (config: SessionConfig) => void
  onCancel: () => void
  children?: ReactNode
}

export function SetupPanel({
  title,
  mode,
  tipDescription,
  showLexiconOptions = false,
  allowEndingMode = true,
  initial,
  onStart,
  onCancel,
  children,
}: Props) {
  const [combos, setCombos] = useState<CaseSelection[]>(initial.enabledCombos)
  const [cases, setCases] = useState<CaseId[]>(initial.enabledCases)
  const [limit, setLimit] = useState<number | null>(initial.questionLimit)
  const [showTips, setShowTips] = useState(initial.showTips)
  const [answerMode, setAnswerMode] = useState<AnswerMode>(initial.answerMode)
  const [freqPool, setFreqPool] = useState<FreqPoolId>(initial.freqPool)
  const [counts, setCounts] = useState({ nouns: 0, adjectives: 0, verbs: 0 })

  useEffect(() => {
    if (!showLexiconOptions) return
    let cancelled = false
    void import('../data/lexicon/load').then((m) => {
      if (!cancelled) setCounts(m.lexiconCounts(freqPool))
    })
    return () => {
      cancelled = true
    }
  }, [showLexiconOptions, freqPool])

  const comboCount = combos.length
  const caseCount = cases.length

  const canStart = useMemo(() => {
    if (mode === 'endings') return comboCount >= 1
    if (mode === 'verbs' || mode === 'pronouns') return true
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
      answerMode,
      freqPool,
    })
  }

  return (
    <div className="setup">
      <header className="setup__header">
        <p className="eyebrow">Runde einrichten</p>
        <h1>{title}</h1>
      </header>

      {mode === 'endings' && (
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
      )}

      {mode === 'cases' && (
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

      {showLexiconOptions && (
        <>
          <section className="setup-block">
            <h2>Antwortmodus</h2>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${answerMode === 'fullForm' ? 'is-on' : ''}`}
                onClick={() => setAnswerMode('fullForm')}
              >
                Wortform wählen
              </button>
              <button
                type="button"
                className={`chip-btn ${answerMode === 'fullFormType' ? 'is-on' : ''}`}
                onClick={() => setAnswerMode('fullFormType')}
              >
                Wortform tippen
              </button>
              {mode === 'endings' && allowEndingMode && (
                <button
                  type="button"
                  className={`chip-btn ${answerMode === 'ending' ? 'is-on' : ''}`}
                  onClick={() => setAnswerMode('ending')}
                >
                  Nur Endung
                </button>
              )}
            </div>
            <p className="muted small" style={{ marginTop: '0.55rem' }}>
              {mode === 'endings'
                ? answerMode === 'ending'
                  ? 'Endungsmodus nutzt den kleinen Regel-Pool.'
                  : 'Wörterbuchformen aus OpenRussian.'
                : 'Wörterbuch- / Tabellenformen.'}
            </p>
          </section>

          {mode !== 'pronouns' && (
            <section className="setup-block">
              <h2>Wortschatz</h2>
              <div className="chip-row">
                {(
                  [
                    ['top1000', 'Top 1.000'],
                    ['top3000', 'Top 3.000'],
                    ['top10000', 'Top 10.000'],
                    ['all', 'Alles'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`chip-btn ${freqPool === id ? 'is-on' : ''}`}
                    onClick={() => setFreqPool(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="muted small" style={{ marginTop: '0.55rem' }}>
                Verfügbar: {counts.nouns} Substantive · {counts.adjectives} Adjektive ·{' '}
                {counts.verbs} Verben
              </p>
            </section>
          )}
        </>
      )}

      {children}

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
