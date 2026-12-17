export type CaseId =
  | 'nominative'
  | 'genitive'
  | 'dative'
  | 'accusative'
  | 'instrumental'
  | 'prepositional'

export type NumberId = 'singular' | 'plural'

export type Gender = 'masculine' | 'feminine' | 'neuter'

export type Animacy = 'animate' | 'inanimate'

export type NounParadigm =
  | 'm_hard'
  | 'm_soft'
  | 'm_ij'
  | 'f_a'
  | 'f_ya'
  | 'f_soft'
  | 'n_o'
  | 'n_e'
  | 'n_ie'

export type AdjParadigm = 'hard' | 'soft'

export type WordKind = 'noun' | 'adjective'

export interface CaseMeta {
  id: CaseId
  nameDe: string
  nameRu: string
  shortDe: string
  question: string
}

export interface Noun {
  lemma: string
  stem: string
  gender: Gender
  animacy: Animacy
  paradigm: NounParadigm
  meaningDe: string
}

export interface Adjective {
  lemma: string
  stem: string
  paradigm: AdjParadigm
  meaningDe: string
}

export interface CaseContext {
  id: string
  prompt: string
  hint?: string
  correctCase: CaseId
  explanation: string
}

export interface CaseSelection {
  caseId: CaseId
  number: NumberId
}

export type AnswerMode = 'ending' | 'fullForm' | 'fullFormType'

export type FreqPoolId = 'top1000' | 'top3000' | 'top10000' | 'all'

/** Preferences remembered between sessions */
export interface Settings {
  enabledCombos: CaseSelection[]
  enabledCases: CaseId[]
  questionLimit: number | null
  showTips: boolean
  answerMode: AnswerMode
  freqPool: FreqPoolId
}

/** Active round config (from setup panel) */
export interface SessionConfig {
  enabledCombos: CaseSelection[]
  enabledCases: CaseId[]
  questionLimit: number | null
  showTips: boolean
  answerMode: AnswerMode
  freqPool: FreqPoolId
}
