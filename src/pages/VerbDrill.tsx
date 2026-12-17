import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig } from '../types'
import { formsMatch } from '../utils/normalize'
import { logAttempt } from '../utils/progress'
import {
  createVerbQuestion,
  DEFAULT_VERB_SETUP,
  type VerbPerson,
  type VerbQuestion,
  type VerbSetup,
  type VerbTense,
  type PastAgree,
} from '../utils/verbQuiz'

type Phase = 'setup' | 'play' | 'done'

export function VerbDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [setup, setSetup] = useState<VerbSetup>({
    ...DEFAULT_VERB_SETUP,
    freqPool: settings.freqPool,
    answerMode: settings.answerMode === 'ending' ? 'fullForm' : settings.answerMode === 'fullFormType' ? 'fullFormType' : 'fullForm',
    questionLimit: settings.questionLimit,
    showTips: settings.showTips,
  })
  const [question, setQuestion] = useState<VerbQuestion | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const loadNext = useCallback((s: VerbSetup) => {
    setSelected(null)
    setTyped('')
    setQuestion(createVerbQuestion(s))
  }, [])

  function startFromPanel(cfg: SessionConfig) {
    const next: VerbSetup = {
      ...setup,
      freqPool: cfg.freqPool,
      questionLimit: cfg.questionLimit,
      showTips: cfg.showTips,
      answerMode: cfg.answerMode === 'fullFormType' ? 'fullFormType' : 'fullForm',
    }
    saveSettings({ ...settings, ...cfg, answerMode: next.answerMode })
    setSetup(next)
    setScore({ correct: 0, total: 0 })
    setPhase('play')
    loadNext(next)
  }

  function toggleTense(t: VerbTense) {
    setSetup((s) => {
      const has = s.tenses.includes(t)
      const tenses = has ? s.tenses.filter((x) => x !== t) : [...s.tenses, t]
      return { ...s, tenses: tenses.length ? tenses : s.tenses }
    })
  }

  function togglePerson(p: VerbPerson) {
    setSetup((s) => {
      const has = s.persons.includes(p)
      const persons = has ? s.persons.filter((x) => x !== p) : [...s.persons, p]
      return { ...s, persons: persons.length ? persons : s.persons }
    })
  }

  function togglePast(a: PastAgree) {
    setSetup((s) => {
      const has = s.pastAgrees.includes(a)
      const pastAgrees = has ? s.pastAgrees.filter((x) => x !== a) : [...s.pastAgrees, a]
      return { ...s, pastAgrees: pastAgrees.length ? pastAgrees : s.pastAgrees }
    })
  }

  function record(ok: boolean) {
    if (question) {
      const tenseTag =
        question.tense === 'past'
          ? 'verb.past'
          : question.tense === 'present'
            ? 'verb.present'
            : 'verb.future'
      logAttempt({
        exerciseId: 'verbs',
        skillTags: [tenseTag, `verb.${question.tense}`, `verb.aspect.${question.aspect}`],
        correct: ok,
      })
    }
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
  }

  function choose(choice: string) {
    if (!question || selected !== null) return
    setSelected(choice)
    record(formsMatch(choice, question.accepted))
  }

  function submitTyped() {
    if (!question || selected !== null) return
    const value = typed.trim()
    if (!value) return
    setSelected(value)
    record(formsMatch(value, question.accepted))
  }

  function goNext() {
    if (setup.questionLimit !== null && score.total >= setup.questionLimit) {
      setPhase('done')
      return
    }
    loadNext(setup)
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
          title="Verben – Konjugation"
          mode="verbs"
          showLexiconOptions
          tipDescription="Aspekt / Zeitform als Hinweis"
          initial={{ ...settings, answerMode: setup.answerMode, freqPool: setup.freqPool }}
          onStart={startFromPanel}
          onCancel={() => navigate('/')}
        >
          <section className="setup-block">
            <h2>Zeitformen</h2>
            <div className="chip-row">
              {(
                [
                  ['present', 'Präsens'],
                  ['past', 'Vergangenheit'],
                  ['simpleFuture', 'Einf. Futur'],
                  ['analyticFuture', 'Analyt. Futur'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${setup.tenses.includes(id) ? 'is-on' : ''}`}
                  onClick={() => toggleTense(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
          <section className="setup-block">
            <h2>Personen (Präsens/Futur)</h2>
            <div className="chip-row">
              {(
                [
                  ['sg1', 'я'],
                  ['sg2', 'ты'],
                  ['sg3', 'он'],
                  ['pl1', 'мы'],
                  ['pl2', 'вы'],
                  ['pl3', 'они'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${setup.persons.includes(id) ? 'is-on' : ''}`}
                  onClick={() => togglePerson(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
          <section className="setup-block">
            <h2>Vergangenheit</h2>
            <div className="chip-row">
              {(
                [
                  ['masculine', 'он'],
                  ['feminine', 'она'],
                  ['neuter', 'оно'],
                  ['plural', 'они'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${setup.pastAgrees.includes(id) ? 'is-on' : ''}`}
                  onClick={() => togglePast(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        </SetupPanel>
      </>
    )
  }

  if (phase === 'done') {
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

  if (!question) {
    return (
      <>
        <div className="drill">
          <div className="empty-state">
            <h1>Keine Übung möglich</h1>
            <p>Passende Verbformen für die Filter fehlen.</p>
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
    setup.questionLimit === null ? `${qNum}` : `${qNum}/${setup.questionLimit}`

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">Verben</p>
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
            <span className="tag tag--sense">{question.promptLabel}</span>
            <span className={`tag ${question.aspect === 'perfective' ? 'tag--case-accusative' : 'tag--case-dative'}`}>
              {question.aspect === 'perfective' ? 'vollendet' : 'unvollendet'}
            </span>
          </div>
          {setup.showTips && (
            <div className="tip-row">
              {question.tips.map((t) => (
                <span key={t} className="tip-chip">
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="stem-display">
            <span className="stem-display__lemma">
              {question.lemma}
              <small>{question.meaningDe}</small>
            </span>
            {answered ? (
              <p
                className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
              >
                <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
                <span lang="ru">
                  {question.pronoun} {question.accepted[0]}
                </span>
              </p>
            ) : (
              <p className="context-prompt" lang="ru">
                {question.pronoun} ___
              </p>
            )}
          </div>
        </div>

        {setup.answerMode === 'fullFormType' ? (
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
              placeholder="Форма…"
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
                  <span className="choice__ending" style={{ fontSize: '1.15rem' }}>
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
        onContinue={goNext}
      />
      <RulesPeek />
    </>
  )
}
