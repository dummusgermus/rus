import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { MOTION_ITEMS, type MotionItem } from '../data/motion'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig } from '../types'
import { formsMatch } from '../utils/normalize'
import { logAttempt } from '../utils/progress'

type Phase = 'setup' | 'play' | 'done'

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

export function MotionDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [item, setItem] = useState<MotionItem | null>(null)
  const [choices, setChoices] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [seen, setSeen] = useState<string[]>([])

  const loadNext = useCallback((avoid: string[] = []) => {
    setSelected(null)
    let next = rand(MOTION_ITEMS)
    for (let i = 0; i < 10 && avoid.includes(next.id); i++) next = rand(MOTION_ITEMS)
    setItem(next)
    setChoices(shuffle([...next.choices]))
    setSeen((prev) => [...prev.slice(-30), next.id])
  }, [])

  function start(cfg: SessionConfig) {
    saveSettings({ ...settings, ...cfg })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setSeen([])
    setPhase('play')
    loadNext([])
  }

  function choose(choice: string) {
    if (!item || !config || selected !== null) return
    setSelected(choice)
    const ok = formsMatch(choice, item.accepted)
    logAttempt({
      exerciseId: 'motion',
      skillTags: [item.skillTag, 'verb.motion'],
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
    loadNext(seen)
  }

  useAutoAdvance(
    phase === 'play' && selected !== null && item !== null && formsMatch(selected, item.accepted),
    goNext,
  )

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title="Bewegungsverben"
          mode="pronouns"
          tipDescription="Kontext-Hinweis (Fuß/Fahrzeug, jetzt/Gewohnheit)"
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

  if (!item || !config) {
    return (
      <>
        <div className="drill">
          <div className="empty-state">
            <h1>Keine Übung</h1>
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
  const isCorrect = answered && formsMatch(selected!, item.accepted)
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">Bewegungsverben</p>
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
            <span className="tag tag--sense" lang="ru">
              {item.pair}
            </span>
          </div>
          {answered ? (
            <p
              className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
            >
              <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
              <span lang="ru">{item.accepted[0]}</span>
            </p>
          ) : null}
          <p className="context-prompt" lang="ru">
            {item.prompt}
          </p>
          <p className="prep-meaning">{item.meaningDe}</p>
          {config.showTips && item.hint && <p className="hint-line">{item.hint}</p>}
          {answered && <p className="hint-line">{item.explanation}</p>}
        </div>

        <div className="choices" role="group" aria-label="Antwort wählen">
          {choices.map((choice) => {
            let state = ''
            if (answered) {
              if (formsMatch(choice, item.accepted)) state = 'is-correct'
              else if (choice === selected) state = 'is-wrong'
              else state = 'is-dim'
            }
            return (
              <button
                key={choice}
                type="button"
                className={`choice ${state}`}
                onClick={() => choose(choice)}
                disabled={answered}
              >
                <span className="choice__ending" lang="ru">
                  {choice}
                </span>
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
