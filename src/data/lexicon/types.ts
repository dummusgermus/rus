import type { Animacy, CaseId, Gender, NumberId } from '../../types'

export interface LexNoun {
  id: string
  lemma: string
  /** Dictionary headword with stress mark (combining acute), when known. */
  accented?: string
  meaningDe: string
  frequencyRank: number | null
  gender: Gender
  animacy: Animacy
  singularOnly: boolean
  pluralOnly: boolean
  forms: Record<CaseId, Partial<Record<NumberId, string[]>>>
  source: string
}

export interface LexAdjective {
  id: string
  lemma: string
  accented?: string
  meaningDe: string
  frequencyRank: number | null
  paradigm: 'hard' | 'soft'
  forms: {
    masculine: AdjGenderForms
    feminine: AdjGenderForms
    neuter: AdjGenderForms
    plural: AdjPluralForms
  }
  source: string
}

interface AdjGenderForms {
  nominative: { singular: string[] }
  genitive: { singular: string[] }
  dative: { singular: string[] }
  accusative:
    | { singular: string[] }
    | { singularInanimate: string[]; singularAnimate: string[] }
  instrumental: { singular: string[] }
  prepositional: { singular: string[] }
}

interface AdjPluralForms {
  nominative: { plural: string[] }
  genitive: { plural: string[] }
  dative: { plural: string[] }
  accusative: { pluralInanimate: string[]; pluralAnimate: string[] }
  instrumental: { plural: string[] }
  prepositional: { plural: string[] }
}

export type VerbAspect = 'imperfective' | 'perfective'

export interface LexVerb {
  id: string
  lemma: string
  accented?: string
  meaningDe: string
  frequencyRank: number | null
  aspect: VerbAspect
  partner: string | null
  reflexive: boolean
  past: null | {
    masculine: string[]
    feminine: string[]
    neuter: string[]
    plural: string[]
  }
  presfut: null | {
    sg1: string[]
    sg2: string[]
    sg3: string[]
    pl1: string[]
    pl2: string[]
    pl3: string[]
  }
  imperative: {
    singular: string[]
    plural: string[]
  }
  source: string
}

export type FreqPool = 'top1000' | 'top3000' | 'top10000' | 'all'
