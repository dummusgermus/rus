import { ADJECTIVES } from '../data/adjectives'
import { caseLabel, CASES } from '../data/cases'
import { CASE_CONTEXTS } from '../data/contexts'
import { PREPOSITIONS } from '../data/prepositions'
import {
  COMMON_ADJ_ENDINGS,
  COMMON_NOUN_ENDINGS,
  getAdjEnding,
  getNounEnding,
} from '../data/endings'
import { NOUNS } from '../data/nouns'
import type {
  Adjective,
  Animacy,
  CaseId,
  CaseSelection,
  Gender,
  Noun,
  NumberId,
  SessionConfig,
  WordKind,
} from '../types'
import { applySpelling, formFromStem } from './spelling'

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

function uniqueChoices(correct: string, pool: string[], count = 4): string[] {
  const display = (e: string) => (e === '' ? '—' : e)
  const correctDisplay = display(correct)
  const distractors = shuffle(
    [...new Set(pool.map(display))].filter((e) => e !== correctDisplay),
  ).slice(0, count - 1)
  return shuffle([correctDisplay, ...distractors])
}

export function formatEnding(ending: string): string {
  return ending === '' ? '—' : ending
}

export interface EndingQuestion {
  kind: WordKind
  lemma: string
  stem: string
  meaningDe: string
  caseId: CaseId
  number: NumberId
  gender: Gender
  animacy: Animacy
  paradigmLabel: string
  correctEnding: string
  fullForm: string
  choices: string[]
  tips: string[]
}

const PARADIGM_LABELS: Record<string, string> = {
  m_hard: 'Maskulin hart',
  m_soft: 'Maskulin weich',
  m_ij: 'Maskulin auf -й',
  f_a: 'Feminin -а',
  f_ya: 'Feminin -я',
  f_soft: 'Feminin -ь',
  n_o: 'Neutrum -о',
  n_e: 'Neutrum -е',
  n_ie: 'Neutrum -ие',
  hard: 'Hartes Adjektiv',
  soft: 'Weiches Adjektiv',
}

const GENDER_DE: Record<Gender, string> = {
  masculine: 'maskulin',
  feminine: 'feminin',
  neuter: 'neutrum',
}

function pickCombo(enabled: CaseSelection[]): CaseSelection {
  return rand(enabled)
}

export function createEndingQuestion(
  config: SessionConfig,
  kind: WordKind,
): EndingQuestion | null {
  if (config.enabledCombos.length === 0) return null
  return kind === 'noun' ? createNounQuestion(config) : createAdjQuestion(config)
}

function createNounQuestion(config: SessionConfig): EndingQuestion {
  const combo = pickCombo(config.enabledCombos)
  const noun: Noun = rand(NOUNS)
  const raw = getNounEnding(
    noun.paradigm,
    combo.caseId,
    combo.number,
    noun.animacy,
    noun.gender,
  )
  const ending = applySpelling(noun.stem, raw)
  const fullForm = formFromStem(noun.stem, raw)

  return {
    kind: 'noun',
    lemma: noun.lemma,
    stem: noun.stem,
    meaningDe: noun.meaningDe,
    caseId: combo.caseId,
    number: combo.number,
    gender: noun.gender,
    animacy: noun.animacy,
    paradigmLabel: PARADIGM_LABELS[noun.paradigm] ?? noun.paradigm,
    correctEnding: ending,
    fullForm,
    choices: uniqueChoices(ending, COMMON_NOUN_ENDINGS),
    tips: [
      GENDER_DE[noun.gender],
      noun.animacy === 'animate' ? 'belebt' : 'unbelebt',
      PARADIGM_LABELS[noun.paradigm] ?? noun.paradigm,
    ],
  }
}

function createAdjQuestion(config: SessionConfig): EndingQuestion {
  const combo = pickCombo(config.enabledCombos)
  const adj: Adjective = rand(ADJECTIVES)
  const gender: Gender = rand(['masculine', 'feminine', 'neuter'])
  const animacy: Animacy = Math.random() < 0.35 ? 'animate' : 'inanimate'
  const raw = getAdjEnding(
    adj.paradigm,
    combo.caseId,
    combo.number,
    gender,
    animacy,
  )
  const ending = applySpelling(adj.stem, raw)
  const fullForm = formFromStem(adj.stem, raw)

  const tips = [
    combo.number === 'plural' ? 'Plural' : GENDER_DE[gender],
    PARADIGM_LABELS[adj.paradigm] ?? adj.paradigm,
  ]
  if (
    (combo.number === 'singular' && gender === 'masculine') ||
    combo.number === 'plural'
  ) {
    tips.splice(1, 0, animacy === 'animate' ? 'belebt' : 'unbelebt')
  }

  return {
    kind: 'adjective',
    lemma: adj.lemma,
    stem: adj.stem,
    meaningDe: adj.meaningDe,
    caseId: combo.caseId,
    number: combo.number,
    gender,
    animacy,
    paradigmLabel: PARADIGM_LABELS[adj.paradigm] ?? adj.paradigm,
    correctEnding: ending,
    fullForm,
    choices: uniqueChoices(ending, COMMON_ADJ_ENDINGS),
    tips,
  }
}

export interface CaseQuestion {
  kind: 'context' | 'preposition'
  prompt: string
  /** Main Cyrillic text (sentence) */
  display: string
  /** Highlighted prep label, for preposition mode */
  preposition?: string
  meaningDe?: string
  sense?: string
  hint?: string
  correctCase: CaseId
  explanation: string
  example?: string
  choices: { id: CaseId; label: string }[]
}

function buildCaseChoices(correct: CaseId, enabledCases: CaseId[]) {
  const distractorIds = shuffle(
    enabledCases.filter((c) => c !== correct),
  ).slice(0, Math.min(3, enabledCases.length - 1))
  return shuffle([correct, ...distractorIds]).map((id) => {
    const meta = CASES.find((c) => c.id === id)!
    return { id, label: meta.nameDe }
  })
}

export function createCaseQuestion(enabledCases: CaseId[]): CaseQuestion | null {
  if (enabledCases.length < 2) return null

  const pool = CASE_CONTEXTS.filter((c) => enabledCases.includes(c.correctCase))
  if (pool.length === 0) return null

  const item = rand(pool)
  return {
    kind: 'context',
    prompt: 'Welcher Fall?',
    display: item.prompt,
    hint: item.hint,
    correctCase: item.correctCase,
    explanation: item.explanation,
    choices: buildCaseChoices(item.correctCase, enabledCases),
  }
}

export function createPrepositionQuestion(
  enabledCases: CaseId[],
): CaseQuestion | null {
  if (enabledCases.length < 2) return null

  const pool = PREPOSITIONS.filter((p) => enabledCases.includes(p.correctCase))
  if (pool.length === 0) return null

  const item = rand(pool)
  return {
    kind: 'preposition',
    prompt: 'Welchen Fall braucht die Lücke?',
    display: item.sentence,
    preposition: item.preposition,
    meaningDe: item.meaningDe,
    sense: item.sense,
    hint: item.hint,
    correctCase: item.correctCase,
    explanation: item.explanation,
    example: item.filled,
    choices: buildCaseChoices(item.correctCase, enabledCases),
  }
}

/** kept for label helpers used elsewhere */
export { caseLabel }
