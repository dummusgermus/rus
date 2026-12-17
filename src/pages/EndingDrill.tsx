import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CaseNumberTags } from '../components/CaseTag'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig, WordKind } from '../types'
import {
  createFullFormQuestion,
  type FullFormQuestion,
} from '../utils/formQuiz'
import { formsMatch } from '../utils/normalize'
import { logAttempt } from '../utils/progress'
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
type AnyQuestion = EndingQuestion | FullFormQuestion

function isEndingQ(q: AnyQuestion): q is EndingQuestion {
  return 'correctEnding' in q && 'stem' in q
}

export function EndingDrill({ kind, title }: Props) {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<AnyQuestion | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const loadNext = useCallback(
    (cfg: SessionConfig) => {
      setSelected(null)
      setTyped('')
      if (cfg.answerMode === 'ending') {
        setQuestion(createEndingQuestion(cfg, kind))
      } else {
        setQuestion(createFullFormQuestion(cfg, kind))
      }
    },
    [kind],
  )

  function start(cfg: SessionConfig) {
    saveSettings({ ...settings, ...cfg })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setPhase('play')
    loadNext(cfg)
  }

  function mark(ok: boolean) {
    if (question) {
      const tags = [
        `${kind}.${question.caseId}.${question.number}`,
        kind === 'noun' && question.caseId === 'accusative'
          ? `noun.acc.${question.number}.${question.animacy}`
          : '',
        kind === 'noun' && question.caseId === 'genitive' && question.number === 'plural'
          ? 'noun.gen.pl'
          : '',
      ].filter(Boolean)
      logAttempt({ exerciseId: kind, skillTags: tags, correct: ok })
    }
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function choose(choice: string) {
    if (!question || !config || selected !== null) return
    setSelected(choice)
    if (isEndingQ(question)) {
      mark(choice === formatEnding(question.correctEnding))
    } else {
      mark(formsMatch(choice, question.accepted))
    }
  }

  function submitTyped() {
    if (!question || !config || selected !== null || isEndingQ(question)) return
    const value = typed.trim()
    if (!value) return
    setSelected(value)
    mark(formsMatch(value, question.accepted))
  }

  function goNext() {
    if (!config) return
    if (config.questionLimit !== null && score.total >= config.questionLimit) {
      setPhase('done')
      return
    }
    loadNext(config)
  }

  const autoCorrect =
    phase === 'play' &&
    selected !== null &&
    question !== null &&
    (isEndingQ(question)
      ? selected === formatEnding(question.correctEnding)
      : formsMatch(selected, question.accepted))
  useAutoAdvance(autoCorrect, goNext)

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title={title}
          mode="endings"
          showLexiconOptions
          tipDescription={
            kind === 'noun'
              ? 'Geschlecht und Belebtheit anzeigen'
              : 'Genus/Animacy-Hinweise anzeigen'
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
            <h1>Keine Übung möglich</h1>
            <p>Pool/Filter zu klein oder keine Formen verfügbar.</p>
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
  const isCorrect = isEndingQ(question)
    ? answered && selected === formatEnding(question.correctEnding)
    : answered && formsMatch(selected!, question.accepted)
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
            <span className="pill">{score.correct} richtig</span>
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

            {isEndingQ(question) ? (
              <div className="stem-display__formula" aria-label="Stamm plus Endung">
                <span className="stem">{question.stem}</span>
                <span className="plus">+</span>
                <span className={`ending-slot ${answered ? (isCorrect ? 'is-ok' : 'is-bad') : ''}`}>
                  {answered ? formatEnding(question.correctEnding) : '?'}
                </span>
              </div>
            ) : null}

            {answered ? (
              <p
                className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
              >
                <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
                <span lang="ru">
                  {isEndingQ(question) ? question.fullForm : question.accepted[0]}
                </span>
              </p>
            ) : !isEndingQ(question) ? (
              <p className="prompt-panel__label" style={{ marginTop: '0.75rem' }}>
                {config.answerMode === 'fullFormType'
                  ? 'Schreibe die vollständige Form'
                  : 'Wähle die vollständige Form'}
                {question.kind === 'adjective' && (
                  <>
                    {' '}
                    ·{' '}
                    {question.number === 'plural'
                      ? 'Plural'
                      : question.gender === 'masculine'
                        ? 'Maskulin'
                        : question.gender === 'feminine'
                          ? 'Feminin'
                          : 'Neutrum'}
                    {(question.caseId === 'accusative' &&
                      (question.number === 'plural' || question.gender === 'masculine')) && (
                      <> · {question.animacy === 'animate' ? 'belebt' : 'unbelebt'}</>
                    )}
                  </>
                )}
              </p>
            ) : null}
          </div>
        </div>

        {config.answerMode === 'fullFormType' && !isEndingQ(question) ? (
          <form
            className="type-answer"
            onSubmit={(e) => {
              e.preventDefault()
              if (!answered) submitTyped()
            }}
          >
            <input
              type="text"
              lang="ru"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={answered ? selected! : typed}
              disabled={answered}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="Форма…"
              className={`type-answer__input ${answered ? (isCorrect ? 'is-ok' : 'is-bad') : ''}`}
            />
            {!answered && (
              <button type="submit" className="btn btn--primary">
                Prüfen
              </button>
            )}
          </form>
        ) : (
          <div className="choices" role="group" aria-label="Antwort wählen">
            {(isEndingQ(question) ? question.choices : question.choices).map((choice) => {
              let state = ''
              if (answered) {
                const ok = isEndingQ(question)
                  ? choice === formatEnding(question.correctEnding)
                  : formsMatch(choice, question.accepted)
                if (ok) state = 'is-correct'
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
        )}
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
