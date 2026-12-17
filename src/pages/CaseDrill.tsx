import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { CASES } from '../data/cases'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { CaseId, SessionConfig } from '../types'
import {
  createCaseQuestion,
  createPrepositionQuestion,
  type CaseQuestion,
} from '../utils/quiz'

type Phase = 'setup' | 'play' | 'done'

interface Props {
  mode: 'context' | 'preposition'
  title: string
  subtitle: string
}

export function CaseDrill({ mode, title, subtitle }: Props) {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<CaseQuestion | null>(null)
  const [selected, setSelected] = useState<CaseId | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const loadNext = useCallback(
    (cfg: SessionConfig) => {
      setSelected(null)
      setQuestion(
        mode === 'preposition'
          ? createPrepositionQuestion(cfg.enabledCases)
          : createCaseQuestion(cfg.enabledCases),
      )
    },
    [mode],
  )

  function start(cfg: SessionConfig) {
    saveSettings({
      ...settings,
      ...cfg,
    })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setPhase('play')
    loadNext(cfg)
  }

  function choose(id: CaseId) {
    if (!question || !config || selected !== null) return
    setSelected(id)
    const ok = id === question.correctCase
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
    phase === 'play' && selected !== null && question !== null && selected === question.correctCase,
    goNext,
  )

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title={title}
          mode="cases"
          tipDescription={
            mode === 'preposition'
              ? 'Bedeutungshinweis ohne den Fall zu nennen'
              : 'Kontexthinweis ohne den Fall zu nennen'
          }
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
            <p>Mindestens zwei Fälle auswählen.</p>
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
  const isCorrect = answered && selected === question.correctCase
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">{subtitle}</p>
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
          {answered ? (
            <p
              className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
            >
              <small>{isCorrect ? 'Richtig' : 'Richtige Lösung'}</small>
              <span>
                {CASES.find((c) => c.id === question.correctCase)?.nameDe}
                {question.example ? (
                  <>
                    {' '}
                    · <span lang="ru">{question.example}</span>
                  </>
                ) : null}
              </span>
            </p>
          ) : (
            <p className="prompt-panel__label">{question.prompt}</p>
          )}

          {question.kind === 'preposition' && (
            <div className="prompt-panel__tags">
              {question.preposition && (
                <span className="tag tag--prep" lang="ru">
                  {question.preposition}
                </span>
              )}
              {question.sense && (
                <span className="tag tag--sense">{question.sense}</span>
              )}
            </div>
          )}

          <p className="context-prompt" lang="ru">
            {question.display}
          </p>

          {question.kind === 'preposition' && question.meaningDe && (
            <p className="prep-meaning">{question.meaningDe}</p>
          )}

          {config.showTips && question.hint && (
            <p className="hint-line">{question.hint}</p>
          )}
        </div>

        <div className="choices choices--cases" role="group" aria-label="Fall wählen">
          {question.choices.map((choice) => {
            const meta = CASES.find((c) => c.id === choice.id)!
            let state = ''
            if (answered) {
              if (choice.id === question.correctCase) state = 'is-correct'
              else if (choice.id === selected) state = 'is-wrong'
              else state = 'is-dim'
            }
            return (
              <button
                key={choice.id}
                type="button"
                className={`choice choice--case ${state}`}
                onClick={() => choose(choice.id)}
                disabled={answered}
              >
                <span className={`choice__ending tag-inline tag--case-${choice.id}`}>
                  {choice.label}
                </span>
                <span className="choice__sub">
                  {meta.nameRu} · {meta.question}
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
