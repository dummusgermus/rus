import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CaseNumberTags } from '../components/CaseTag'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig } from '../types'
import { formsMatch } from '../utils/normalize'
import {
  createPhraseQuestion,
  type PhraseKind,
  type PhraseQuestion,
} from '../utils/phraseQuiz'
import { logAttempt } from '../utils/progress'

type Phase = 'setup' | 'play' | 'done'

export function PhraseDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [phraseKind, setPhraseKind] = useState<PhraseKind>('adjNoun')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<PhraseQuestion | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const loadNext = useCallback((cfg: SessionConfig, kind: PhraseKind) => {
    setSelected(null)
    setTyped('')
    setQuestion(createPhraseQuestion(cfg, kind))
  }, [])

  function start(cfg: SessionConfig) {
    const next: SessionConfig = {
      ...cfg,
      answerMode: cfg.answerMode === 'ending' ? 'fullForm' : cfg.answerMode,
    }
    saveSettings({ ...settings, ...next })
    setConfig(next)
    setScore({ correct: 0, total: 0 })
    setPhase('play')
    loadNext(next, phraseKind)
  }

  function mark(ok: boolean) {
    if (question) {
      logAttempt({
        exerciseId: 'phrases',
        skillTags: [question.skillTag, `phrase.${question.caseId}.${question.number}`],
        correct: ok,
      })
    }
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function choose(choice: string) {
    if (!question || !config || selected !== null) return
    setSelected(choice)
    mark(formsMatch(choice, question.accepted))
  }

  function submitTyped() {
    if (!question || !config || selected !== null) return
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
    loadNext(config, phraseKind)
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
          title="Wortgruppen"
          mode="endings"
          showLexiconOptions
          allowEndingMode={false}
          tipDescription="Genus und Belebtheit des Substantivs anzeigen"
          initial={{
            ...settings,
            answerMode: settings.answerMode === 'ending' ? 'fullForm' : settings.answerMode,
          }}
          onStart={start}
          onCancel={() => navigate('/')}
        >
          <section className="setup-block">
            <h2>Muster</h2>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${phraseKind === 'adjNoun' ? 'is-on' : ''}`}
                onClick={() => setPhraseKind('adjNoun')}
              >
                Adj + Nomen
              </button>
              <button
                type="button"
                className={`chip-btn ${phraseKind === 'possAdjNoun' ? 'is-on' : ''}`}
                onClick={() => setPhraseKind('possAdjNoun')}
              >
                Possessiv + Adj + Nomen
              </button>
            </div>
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
            <p className="eyebrow">Wortgruppen</p>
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
              {question.lemmaPhrase}
              <small>{question.meaningDe}</small>
            </span>
            {answered ? (
              <p
                className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
              >
                <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
                <span lang="ru">{question.accepted[0]}</span>
              </p>
            ) : (
              <p className="prompt-panel__label" style={{ marginTop: '0.75rem' }}>
                {typeMode
                  ? 'Schreibe die deklinierte Wortgruppe'
                  : 'Wähle die deklinierte Wortgruppe'}
              </p>
            )}
          </div>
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
              type="text"
              lang="ru"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={answered ? selected! : typed}
              disabled={answered}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="мой новый стол…"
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
