import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CaseNumberTags } from '../components/CaseTag'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig, WordKind } from '../types'
import {
  createEndingQuestion,
  formatEnding,
  type EndingQuestion,
} from '../utils/quiz'

interface Props {
  kind: WordKind
  title: string
}

type Phase = 'setup' | 'play' | 'done'

export function EndingDrill({ kind, title }: Props) {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<EndingQuestion | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [roundDone, setRoundDone] = useState(false)

  const loadNext = useCallback((cfg: SessionConfig) => {
    setSelected(null)
    setQuestion(createEndingQuestion(cfg, kind))
  }, [kind])

  function start(cfg: SessionConfig) {
    saveSettings({
      ...settings,
      enabledCombos: cfg.enabledCombos,
      enabledCases: cfg.enabledCases,
      questionLimit: cfg.questionLimit,
      showTips: cfg.showTips,
    })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setRoundDone(false)
    setPhase('play')
    loadNext(cfg)
  }

  function choose(choice: string) {
    if (!question || !config || selected !== null || roundDone) return
    setSelected(choice)
    const ok = choice === formatEnding(question.correctEnding)
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function goNext() {
    if (!config) return
    const nextTotal = score.total
    if (config.questionLimit !== null && nextTotal >= config.questionLimit) {
      setRoundDone(true)
      setPhase('done')
      return
    }
    loadNext(config)
  }

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title={title}
          mode="endings"
          initial={settings}
          onStart={start}
          onCancel={() => navigate('/')}
        />
        <RulesPeek />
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
            <p>Wähle mindestens einen Fall.</p>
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
  const isCorrect = answered && selected === formatEnding(question.correctEnding)
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">{title}</p>
            <h1>Frage {progress}</h1>
          </div>
          <div className="score-pills">
            <span className="pill">
              {score.correct} richtig
            </span>
            <button type="button" className="text-btn" onClick={() => setPhase('setup')}>
              Setup
            </button>
          </div>
        </header>

        <div className="prompt-panel">
          <CaseNumberTags caseId={question.caseId} number={question.number} />

          {config.showTips && (
            <div className="tip-row">
              {question.tips.map((tip) => (
                <span key={tip} className="tip-chip">
                  {tip}
                </span>
              ))}
            </div>
          )}

          <div className="stem-display">
            <span className="stem-display__lemma">
              {question.lemma}
              <small>{question.meaningDe}</small>
            </span>
            <div className="stem-display__formula" aria-label="Stamm plus Endung">
              <span className="stem">{question.stem}</span>
              <span className="plus">+</span>
              <span className={`ending-slot ${answered ? (isCorrect ? 'is-ok' : 'is-bad') : ''}`}>
                {answered ? formatEnding(question.correctEnding) : '?'}
              </span>
            </div>
          </div>
        </div>

        <div className="choices" role="group" aria-label="Endung wählen">
          {question.choices.map((choice) => {
            let state = ''
            if (answered) {
              if (choice === formatEnding(question.correctEnding)) state = 'is-correct'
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
                <span className="choice__ending">{choice}</span>
              </button>
            )
          })}
        </div>

        {answered && (
          <div className={`feedback ${isCorrect ? 'is-ok' : 'is-bad'}`}>
            <p>
              {isCorrect ? 'Richtig.' : 'Nicht ganz.'} Form:{' '}
              <strong lang="ru">{question.fullForm}</strong>
            </p>
            <button type="button" className="btn btn--primary" onClick={goNext}>
              {config.questionLimit !== null && score.total >= config.questionLimit
                ? 'Ergebnis'
                : 'Weiter'}
            </button>
          </div>
        )}
      </div>
      <RulesPeek />
    </>
  )
}
