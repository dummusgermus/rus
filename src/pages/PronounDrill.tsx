import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { CASES } from '../data/cases'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import {
  PRONOUN_FORMS,
  type PronounCategory,
  type PronounForm,
} from '../data/pronouns'
import { useSettings } from '../hooks/useSettings'
import type { CaseId, SessionConfig } from '../types'
import { formsMatch, normalizeRu } from '../utils/normalize'

type Phase = 'setup' | 'play' | 'done'

interface PronounQuestion {
  item: PronounForm
  prompt: string
  accepted: string[]
  choices: string[]
  usedPrep?: string
}

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

function makeQuestion(
  pool: PronounForm[],
  preferPrep: boolean,
): PronounQuestion | null {
  if (!pool.length) return null
  for (let i = 0; i < 30; i++) {
    const item = rand(pool)
    const prepEntries = item.afterPrep ? Object.entries(item.afterPrep) : []
    const usePrep = preferPrep && prepEntries.length > 0 && Math.random() < 0.55
    let accepted = item.forms
    let usedPrep: string | undefined
    let prompt = `${item.lemma}${item.context ? ` · ${item.context}` : ''}`
    if (usePrep) {
      const [prep, forms] = rand(prepEntries)
      accepted = forms
      usedPrep = prep
      prompt = `${prep} ___ (${item.lemma})`
    } else {
      prompt = `${item.lemma} → ${CASES.find((c) => c.id === item.caseId)?.nameDe}`
      if (item.context) prompt += ` · ${item.context}`
    }

    const distractors: string[] = []
    for (const other of pool) {
      if (other.lemma === item.lemma) distractors.push(...other.forms)
      if (other.afterPrep) {
        for (const forms of Object.values(other.afterPrep)) distractors.push(...forms)
      }
    }
    const acc = new Set(accepted.map((a) => normalizeRu(a)))
    const poolChoices = [...new Set(distractors.filter((d) => !acc.has(normalizeRu(d))))]
    if (poolChoices.length < 1) continue
    const choices = shuffle([accepted[0]!, ...shuffle(poolChoices).slice(0, 3)])
    return { item, prompt, accepted, choices, usedPrep }
  }
  return null
}

export function PronounDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [categories, setCategories] = useState<PronounCategory[]>([
    'personal',
    'possessive',
    'demonstrative',
    'reflexive',
    'interrogative',
  ])
  const [cases, setCases] = useState<CaseId[]>(settings.enabledCases)
  const [preferPrep, setPreferPrep] = useState(true)
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<PronounQuestion | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const pool = useMemo(
    () =>
      PRONOUN_FORMS.filter(
        (p) => categories.includes(p.category) && cases.includes(p.caseId),
      ),
    [categories, cases],
  )

  const loadNext = useCallback(
    (cfg: SessionConfig) => {
      setSelected(null)
      setTyped('')
      setQuestion(makeQuestion(pool, preferPrep))
      void cfg
    },
    [pool, preferPrep],
  )

  function start(cfg: SessionConfig) {
    const next = { ...cfg, enabledCases: cases }
    saveSettings({ ...settings, ...next })
    setConfig(next)
    setScore({ correct: 0, total: 0 })
    setPhase('play')
    loadNext(next)
  }

  function toggleCat(c: PronounCategory) {
    setCategories((prev) => {
      const has = prev.includes(c)
      const next = has ? prev.filter((x) => x !== c) : [...prev, c]
      return next.length ? next : prev
    })
  }

  function toggleCase(id: CaseId) {
    setCases((prev) => {
      const has = prev.includes(id)
      const next = has ? prev.filter((x) => x !== id) : [...prev, id]
      return next.length ? next : prev
    })
  }

  function choose(choice: string) {
    if (!question || selected !== null) return
    setSelected(choice)
    const ok = formsMatch(choice, question.accepted)
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function submitTyped() {
    if (!question || selected !== null) return
    const value = typed.trim()
    if (!value) return
    setSelected(value)
    const ok = formsMatch(value, question.accepted)
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function goNext() {
    if (!config) return
    if (config.questionLimit !== null && score.total >= config.questionLimit) {
      setPhase('done')
      return
    }
    loadNext(config)
  }

  useAutoAdvance(
    phase === 'play' &&
      selected !== null &&
      question !== null &&
      formsMatch(selected, question.accepted),
    goNext,
  )

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title="Pronomen"
          mode="pronouns"
          tipDescription="Kategorie / Kontext"
          showLexiconOptions
          initial={settings}
          onStart={start}
          onCancel={() => navigate('/')}
        >
          <section className="setup-block">
            <h2>Kategorien</h2>
            <div className="chip-row">
              {(
                [
                  ['personal', 'Personal'],
                  ['possessive', 'Possessiv'],
                  ['demonstrative', 'Demonstrativ'],
                  ['reflexive', 'Reflexiv'],
                  ['interrogative', 'Interrogativ'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${categories.includes(id) ? 'is-on' : ''}`}
                  onClick={() => toggleCat(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
          <section className="setup-block">
            <h2>Fälle</h2>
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
            <label className={`tip-toggle ${preferPrep ? 'is-on' : ''}`} style={{ marginTop: '0.75rem' }}>
              <input
                type="checkbox"
                checked={preferPrep}
                onChange={(e) => setPreferPrep(e.target.checked)}
              />
              <span>
                <strong>Auch Präposition + н-Formen</strong>
                <small>z.B. у него, к ней</small>
              </span>
            </label>
          </section>
        </SetupPanel>
      </>
    )
  }

  if (phase === 'done' && config) {
    return (
      <>
        <div className="drill">
          <div className="empty-state">
            <p className="eyebrow">Runde beendet</p>
            <h1>
              {score.correct}/{score.total} richtig
            </h1>
            <div className="hero__actions">
              <button type="button" className="btn btn--primary" onClick={() => setPhase('setup')}>
                Nochmal
              </button>
              <Link to="/" className="btn btn--secondary">
                Menü
              </Link>
            </div>
          </div>
        </div>
        <RulesPeek />
      </>
    )
  }

  if (!question || !config) {
    return (
      <>
        <div className="drill">
          <div className="empty-state">
            <h1>Keine Übung möglich</h1>
            <button type="button" className="btn btn--primary" onClick={() => setPhase('setup')}>
              Zurück
            </button>
          </div>
        </div>
        <RulesPeek />
      </>
    )
  }

  const answered = selected !== null
  const isCorrect = answered && formsMatch(selected!, question.accepted)
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`
  const typeMode = config.answerMode === 'fullFormType'

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">Pronomen</p>
            <h1>Frage {progress}</h1>
          </div>
          <div className="score-pills">
            <span className="pill">{score.correct} richtig</span>
            <button type="button" className="text-btn" onClick={() => setPhase('setup')}>
              Setup
            </button>
          </div>
        </header>

        <div className="prompt-panel">
          <div className="prompt-panel__tags">
            <span className={`tag tag--case tag--case-${question.item.caseId}`}>
              {CASES.find((c) => c.id === question.item.caseId)?.nameDe}
            </span>
            <span className="tag tag--sense">{question.item.category}</span>
          </div>
          <p className="context-prompt" lang="ru">
            {question.prompt}
          </p>
          <p className="prep-meaning">{question.item.meaningDe}</p>
          {answered && (
            <p
              className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
            >
              <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
              <span lang="ru">{question.accepted.join(' / ')}</span>
            </p>
          )}
        </div>

        {typeMode ? (
          <form
            className="type-answer"
            onSubmit={(e) => {
              e.preventDefault()
              if (!answered) submitTyped()
            }}
          >
            <input
              className={`type-answer__input ${answered ? (isCorrect ? 'is-ok' : 'is-bad') : ''}`}
              lang="ru"
              value={answered ? selected! : typed}
              disabled={answered}
              onChange={(e) => setTyped(e.target.value)}
            />
            {!answered && (
              <button type="submit" className="btn btn--primary">
                Prüfen
              </button>
            )}
          </form>
        ) : (
          <div className="choices">
            {question.choices.map((choice) => {
              let state = ''
              if (answered) {
                if (formsMatch(choice, question.accepted)) state = 'is-correct'
                else if (choice === selected) state = 'is-wrong'
                else state = 'is-dim'
              }
              return (
                <button
                  key={choice}
                  type="button"
                  className={`choice ${state}`}
                  disabled={answered}
                  onClick={() => choose(choice)}
                >
                  <span className="choice__ending">{choice}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
      <DrillContinueBar
        visible={answered && !isCorrect}
        onContinue={goNext}
      />
      <RulesPeek />
    </>
  )
}
