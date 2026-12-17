import { CASES } from './cases'
import { PREPOSITIONS } from './prepositions'
import type { CaseId } from '../types'

export interface PrepCheatEntry {
  prep: string
  note?: string
}

/** Build cheatsheet lists from the drill data (plus a few common extras). */
function buildPrepByCase(): Record<CaseId, PrepCheatEntry[]> {
  const map: Record<CaseId, PrepCheatEntry[]> = {
    nominative: [],
    genitive: [],
    dative: [],
    accusative: [],
    instrumental: [],
    prepositional: [],
  }

  for (const p of PREPOSITIONS) {
    const list = map[p.correctCase]
    const exists = list.some(
      (e) => e.prep === p.preposition && e.note === p.sense,
    )
    if (!exists) {
      list.push({ prep: p.preposition, note: p.sense })
    }
  }

  return map
}

export const PREP_BY_CASE = buildPrepByCase()

export const PREP_CASE_ORDER: CaseId[] = CASES.map((c) => c.id).filter(
  (id) => PREP_BY_CASE[id].length > 0,
)

export type GenderCol = 'masculine' | 'feminine' | 'neuter'

export interface NounCheatRow {
  caseId: CaseId
  cells: Record<GenderCol, string[]>
}

/**
 * Cheatsheet: Nom.Sg. shows possible endings.
 * Other rows: Nom.Sg.-ending → target ending.
 */
export const NOUN_SG: NounCheatRow[] = [
  {
    caseId: 'nominative',
    cells: {
      masculine: ['—', 'ь', 'й'],
      feminine: ['а', 'я', 'ь'],
      neuter: ['о', 'е'],
    },
  },
  {
    caseId: 'genitive',
    cells: {
      masculine: ['— → а', 'ь → я', 'й → я'],
      feminine: ['а → ы', 'я → и', 'ь → и'],
      neuter: ['о → а', 'е → я'],
    },
  },
  {
    caseId: 'dative',
    cells: {
      masculine: ['— → у', 'ь → ю', 'й → ю'],
      feminine: ['а → е', 'я → е', 'ь → и'],
      neuter: ['о → у', 'е → ю'],
    },
  },
  {
    caseId: 'accusative',
    cells: {
      masculine: ['unbel. = Nom.', 'bel. = Gen.'],
      feminine: ['а → у', 'я → ю', 'ь = Nom.'],
      neuter: ['= Nom.'],
    },
  },
  {
    caseId: 'instrumental',
    cells: {
      masculine: ['— → ом', 'ь → ем', 'й → ем'],
      feminine: ['а → ой', 'я → ей', 'ь → ью'],
      neuter: ['о → ом', 'е → ем'],
    },
  },
  {
    caseId: 'prepositional',
    cells: {
      masculine: ['— → е', 'ь → е', 'й → е'],
      feminine: ['а → е', 'я → е', 'ь → и'],
      neuter: ['о → е', 'е → е'],
    },
  },
]

/** Plural: same Nom.Sg. endings → plural forms */
export const NOUN_PL: NounCheatRow[] = [
  {
    caseId: 'nominative',
    cells: {
      masculine: ['— → ы/и', 'ь → и', 'й → и'],
      feminine: ['а → ы/и', 'я → и', 'ь → и'],
      neuter: ['о → а', 'е → я'],
    },
  },
  {
    caseId: 'genitive',
    cells: {
      masculine: ['— → ов/ей', 'ь → ей', 'й → ев'],
      feminine: ['а → —', 'я → ь/й', 'ь → ей'],
      neuter: ['о → —', 'е → ей'],
    },
  },
  {
    caseId: 'dative',
    cells: {
      masculine: ['— → ам', 'ь/й → ям'],
      feminine: ['а → ам', 'я/ь → ям'],
      neuter: ['о → ам', 'е → ям'],
    },
  },
  {
    caseId: 'accusative',
    cells: {
      masculine: ['unbel. = Nom.', 'bel. = Gen.'],
      feminine: ['unbel. = Nom.', 'bel. = Gen.'],
      neuter: ['= Nom.'],
    },
  },
  {
    caseId: 'instrumental',
    cells: {
      masculine: ['— → ами', 'ь/й → ями'],
      feminine: ['а → ами', 'я/ь → ями'],
      neuter: ['о → ами', 'е → ями'],
    },
  },
  {
    caseId: 'prepositional',
    cells: {
      masculine: ['— → ах', 'ь/й → ях'],
      feminine: ['а → ах', 'я/ь → ях'],
      neuter: ['о → ах', 'е → ях'],
    },
  },
]

/** Adjective cheatsheet: hard stem (новый-type) */
export const ADJ_HARD_SG: { caseId: CaseId; m: string; f: string; n: string }[] = [
  { caseId: 'nominative', m: 'ый', f: 'ая', n: 'ое' },
  { caseId: 'genitive', m: 'ого', f: 'ой', n: 'ого' },
  { caseId: 'dative', m: 'ому', f: 'ой', n: 'ому' },
  { caseId: 'accusative', m: 'unbel. ый / bel. ого', f: 'ую', n: 'ое' },
  { caseId: 'instrumental', m: 'ым', f: 'ой', n: 'ым' },
  { caseId: 'prepositional', m: 'ом', f: 'ой', n: 'ом' },
]

export const ADJ_HARD_PL: { caseId: CaseId; ending: string }[] = [
  { caseId: 'nominative', ending: 'ые' },
  { caseId: 'genitive', ending: 'ых' },
  { caseId: 'dative', ending: 'ым' },
  { caseId: 'accusative', ending: 'unbel. ые / bel. ых' },
  { caseId: 'instrumental', ending: 'ыми' },
  { caseId: 'prepositional', ending: 'ых' },
]

export const ADJ_SOFT_SG: { caseId: CaseId; m: string; f: string; n: string }[] = [
  { caseId: 'nominative', m: 'ий', f: 'яя', n: 'ее' },
  { caseId: 'genitive', m: 'его', f: 'ей', n: 'его' },
  { caseId: 'dative', m: 'ему', f: 'ей', n: 'ему' },
  { caseId: 'accusative', m: 'unbel. ий / bel. его', f: 'юю', n: 'ее' },
  { caseId: 'instrumental', m: 'им', f: 'ей', n: 'им' },
  { caseId: 'prepositional', m: 'ем', f: 'ей', n: 'ем' },
]

export const ADJ_SOFT_PL: { caseId: CaseId; ending: string }[] = [
  { caseId: 'nominative', ending: 'ие' },
  { caseId: 'genitive', ending: 'их' },
  { caseId: 'dative', ending: 'им' },
  { caseId: 'accusative', ending: 'unbel. ие / bel. их' },
  { caseId: 'instrumental', ending: 'ими' },
  { caseId: 'prepositional', ending: 'их' },
]

export const RULE_TOC = [
  { id: 'prepositions', title: 'Präpositionen' },
  { id: 'nouns', title: 'Substantive' },
  { id: 'adjectives', title: 'Adjektive' },
  { id: 'verbs', title: 'Verben' },
  { id: 'aspect', title: 'Aspekt' },
  { id: 'motion', title: 'Bewegung' },
  { id: 'pronouns', title: 'Pronomen' },
] as const
