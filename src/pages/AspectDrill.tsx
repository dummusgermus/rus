import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DrillContinueBar } from '../components/DrillContinueBar'
import { RulesPeek } from '../components/RulesPeek'
import { SetupPanel } from '../components/SetupPanel'
import { ASPECT_CONTEXTS, ASPECT_PAIRS, type AspectContext, type AspectPair } from '../data/aspect'
import { useAutoAdvance } from '../hooks/useAutoAdvance'
import { useSettings } from '../hooks/useSettings'
import type { SessionConfig } from '../types'
import { formsMatch } from '../utils/normalize'
import { logAttempt } from '../utils/progress'

type Phase = 'setup' | 'play' | 'done'
type Mode = 'pairs' | 'context'

type Question =
  | { kind: 'pair'; pair: AspectPair; ask: 'toPerfective' | 'toImperfective'; accepted: string[]; choices: string[] }
  | { kind: 'context'; item: AspectContext; choices: string[] }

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

function makePairQuestion(): Question {
  const pair = rand(ASPECT_PAIRS)
  const ask = Math.random() < 0.5 ? 'toPerfective' : 'toImperfective'
  const accepted = ask === 'toPerfective' ? [pair.perfective] : [pair.imperfective]
  const distractors = shuffle(
    ASPECT_PAIRS.filter((p) => p.id !== pair.id).flatMap((p) =>
      ask === 'toPerfective' ? [p.perfective] : [p.imperfective],
    ),
  ).slice(0, 3)
  return {
    kind: 'pair',
    pair,
    ask,
    accepted,
    choices: shuffle([accepted[0]!, ...distractors]),
  }
}

function makeContextQuestion(): Question {
  const item = rand(ASPECT_CONTEXTS)
  return { kind: 'context', item, choices: shuffle([...item.choices]) }
}

export function AspectDrill() {
  const navigate = useNavigate()
  const { settings, saveSettings } = useSettings()
  const [phase, setPhase] = useState<Phase>('setup')
  const [mode, setMode] = useState<Mode>('context')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [wrongTags, setWrongTags] = useState<string[]>([])

  const loadNext = useCallback((m: Mode) => {
    setSelected(null)
    setQuestion(m === 'pairs' ? makePairQuestion() : makeContextQuestion())
  }, [])

  function start(cfg: SessionConfig) {
    saveSettings({ ...settings, ...cfg })
    setConfig(cfg)
    setScore({ correct: 0, total: 0 })
    setWrongTags([])
    setPhase('play')
    loadNext(mode)
  }

  function choose(choice: string) {
    if (!question || !config || selected !== null) return
    setSelected(choice)
    const accepted =
      question.kind === 'pair' ? question.accepted : question.item.accepted
    const ok = formsMatch(choice, accepted)
    const tags =
      question.kind === 'pair'
        ? ['verb.aspect.pair']
        : [question.item.skillTag, 'verb.aspect.pair']
    logAttempt({ exerciseId: 'aspect', skillTags: tags, correct: ok })
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
    if (!ok) setWrongTags((t) => [...t, ...tags])
  }

  function goNext() {
    if (!config) return
    if (config.questionLimit !== null && score.total >= config.questionLimit) {
      setPhase('done')
      return
    }
    loadNext(mode)
  }

  useAutoAdvance(
    phase === 'play' &&
      selected !== null &&
      question !== null &&
      formsMatch(
        selected,
        question.kind === 'pair' ? question.accepted : question.item.accepted,
      ),
    goNext,
  )

  if (phase === 'setup') {
    return (
      <>
        <SetupPanel
          title="Verbalaspekt"
          mode="pronouns"
          tipDescription="Kurzer Hinweis zur Lesart (ohne die Lösung)"
          initial={settings}
          onStart={start}
          onCancel={() => navigate('/')}
        >
          <section className="setup-block">
            <h2>Aufgabentyp</h2>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${mode === 'context' ? 'is-on' : ''}`}
                onClick={() => setMode('context')}
              >
                Im Satz
              </button>
              <button
                type="button"
                className={`chip-btn ${mode === 'pairs' ? 'is-on' : ''}`}
                onClick={() => setMode('pairs')}
              >
                Aspektpaare
              </button>
            </div>
          </section>
        </SetupPanel>
      </>
    )
  }

  if (phase === 'done' && config) {
    const highlights = [...new Set(wrongTags)].slice(0, 3)
    return (
      <>
        <div className="drill">
          <div className="empty-state">
            <p className="eyebrow">Runde beendet</p>
            <h1>
              {score.correct}/{score.total} richtig
            </h1>
            {highlights.length > 0 && (
              <p className="muted small">Auffällige Muster: {highlights.join(' · ')}</p>
            )}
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
  const accepted =
    question.kind === 'pair' ? question.accepted : question.item.accepted
  const isCorrect = answered && formsMatch(selected!, accepted)
  const qNum = answered ? score.total : score.total + 1
  const progress =
    config.questionLimit === null ? `${qNum}` : `${qNum}/${config.questionLimit}`

  return (
    <>
      <div className="drill">
        <header className="drill__header">
          <div>
            <p className="eyebrow">Verbalaspekt</p>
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
          {question.kind === 'pair' ? (
            <>
              {answered ? (
                <p
                  className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
                >
                  <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
                  <span lang="ru">{accepted[0]}</span>
                </p>
              ) : (
                <p className="prompt-panel__label">
                  {question.ask === 'toPerfective'
                    ? 'Vollendete Partnerform'
                    : 'Unvollendete Partnerform'}
                </p>
              )}
              <p className="context-prompt" lang="ru">
                {question.ask === 'toPerfective'
                  ? question.pair.imperfective
                  : question.pair.perfective}
              </p>
              <p className="prep-meaning">{question.pair.meaningDe}</p>
              {answered && question.pair.note && (
                <p className="hint-line">{question.pair.note}</p>
              )}
            </>
          ) : (
            <>
              {answered && (
                <p
                  className={`prompt-panel__solution ${isCorrect ? 'is-ok' : 'is-bad'}`}
                >
                  <small>{isCorrect ? 'Richtig' : 'Richtige Form'}</small>
                  <span lang="ru">{accepted[0]}</span>
                </p>
              )}
              <p className="context-prompt" lang="ru">
                {question.item.prompt}
              </p>
              <p className="prep-meaning">{question.item.meaningDe}</p>
              {config.showTips && (
                <p className="hint-line">
                  Lesart: {question.item.reading.replaceAll('_', ' ')}
                </p>
              )}
              {answered && (
                <p className="hint-line">{question.item.explanation}</p>
              )}
            </>
          )}
        </div>

        <div className="choices" role="group" aria-label="Antwort wählen">
          {question.choices.map((choice) => {
            let state = ''
            if (answered) {
              if (formsMatch(choice, accepted)) state = 'is-correct'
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
