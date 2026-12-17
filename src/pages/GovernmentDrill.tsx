import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { CASES } from '../data/cases'
import { GOVERNMENT, type GovernmentItem } from '../data/government'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { CaseId, SessionConfig } from '../types'
import { logAttempt } from '../utils/progress'

type Phase = 'setup' | 'play' | 'done'

interface GovQuestion {
  item: GovernmentItem
  choices: CaseId[]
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

function makeQuestion(enabled: CaseId[]): GovQuestion | null {
  const pool = GOVERNMENT.filter((g) => enabled.includes(g.correctCase))
  if (!pool.length || enabled.length < 2) return null
  const item = rand(pool)
  const others = shuffle(enabled.filter((c) => c !== item.correctCase)).slice(0, 3)
  const choices = shuffle([item.correctCase, ...others])
  return { item, choices }
}

export function GovernmentDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<GovQuestion | null>(null)
  const [selected, setSelected] = useState<CaseId | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [seen, setSeen] = useState<string[]>([])

  const loadNext = useCallback((cfg: SessionConfig, avoid: string[] = []) => {
    setSelected(null)
    let q = makeQuestion(cfg.enabledCases)
    for (let i = 0; i < 12 && q && avoid.includes(q.item.id); i++) {
      q = makeQuestion(cfg.enabledCases)
    }
    setQuestion(q)
    if (q) setSeen((prev) => [...prev.slice(-40), q.item.id])
  }, [])

  function start(cfg: SessionConfig) {
    saveSettings({ ...settings, ...cfg })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setSeen([])
    setPhase('play')
    loadNext(cfg, [])
  }

  function choose(id: CaseId) {
    if (!question || !config || selected !== null) return
    setSelected(id)
    const ok = id === question.item.correctCase
    logAttempt({
      exerciseId: 'government',
      skillTags: [`government.${question.item.correctCase}`, 'government.case'],
      correct: ok,
    })
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function goNext() {
    if (!config) return
    if (config.questionLimit !== null && score.total >= config.questionLimit) {
      setPhase('done')
      return
    }
    loadNext(config, seen)
  }

  useAutoAdvance(
    phase === 'play' &&
      selected !== null &&
      question !== null &&
      selected === question.item.correctCase,
    goNext,
  )

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title="Verb-Rektion"
          mode="cases"
          tipDescription="Zusätzlicher Hinweis ohne den Fall zu nennen"
          initial={settings}
          onStart={start}
          onCancel={() => navigate('/')}
        />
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
            <h1>Zu wenig Fälle</h1>
            <p>Mindestens zwei Fälle auswählen, die in den Rektionsdaten vorkommen.</p>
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
  const isCorrect = answered && selected === question.item.correctCase
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`
  const correctMeta = CASES.find((c) => c.id === question.item.correctCase)

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">Verb-Rektion</p>
            <h1>Frage {progress}</h1>
          </div>
          <div className="score-pills">
            <span className="pill">{score.correct} richtig</span>
            <button type="button" className="text-btn" onClick={() => setPhase('setup')}>
              Setup
            </button>
          </div>
        </header>

        <div className="prompt-panel prompt-panel--context">
          <div className="prompt-panel__tags">
            <span className="tag tag--prep" lang="ru">
              {question.item.verb}
            </span>
            <span className="tag tag--sense" lang="ru">
              {question.item.frame}
            </span>
          </div>
          {answered ? (
            <p
              className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
            >
              <small>{isCorrect ? 'Richtig' : 'Richtige Lösung'}</small>
              <span>
                {correctMeta?.nameDe}
                {' · '}
                <span lang="ru">{question.item.filled}</span>
              </span>
            </p>
          ) : null}
          <p className="context-prompt" lang="ru">
            {question.item.prompt}
          </p>
          <p className="prep-meaning">{question.item.meaningDe}</p>
          {config.showTips && question.item.hint && (
            <p className="hint-line">{question.item.hint}</p>
          )}
          {answered && (
            <p className="hint-line">{question.item.explanation}</p>
          )}
        </div>

        <div className="choices" role="group" aria-label="Fall wählen">
          {question.choices.map((id) => {
            const meta = CASES.find((c) => c.id === id)!
            let state = ''
            if (answered) {
              if (id === question.item.correctCase) state = 'is-correct'
              else if (id === selected) state = 'is-wrong'
              else state = 'is-dim'
            }
            return (
              <button
                key={id}
                type="button"
                className={`choice ${state}`}
                onClick={() => choose(id)}
                disabled={answered}
              >
                <span className="choice__ending">{meta.nameDe}</span>
              </button>
            )
          })}
        </div>
      </div>
      <DrillContinueBar
        visible={answered && !isCorrect}
        label={
          config.questionLimit !== null && score.total >= config.questionLimit
            ? 'Ergebnis'
            : 'Weiter'
        }
        onContinue={goNext}
      />
      <RulesPeek />
    </>
  )
}
