import type { CaseId, CaseMeta, CaseSelection, NumberId } from '../types'

export const CASES: CaseMeta[] = [
  {
    id: 'nominative',
    nameDe: 'Nominativ',
    nameRu: 'Именительный',
    shortDe: 'Nom.',
    question: 'Wer? Was?',
  },
  {
    id: 'genitive',
    nameDe: 'Genitiv',
    nameRu: 'Родительный',
    shortDe: 'Gen.',
    question: 'Wessen?',
  },
  {
    id: 'dative',
    nameDe: 'Dativ',
    nameRu: 'Дательный',
    shortDe: 'Dat.',
    question: 'Wem?',
  },
  {
    id: 'accusative',
    nameDe: 'Akkusativ',
    nameRu: 'Винительный',
    shortDe: 'Akk.',
    question: 'Wen? Was?',
  },
  {
    id: 'instrumental',
    nameDe: 'Instrumental',
    nameRu: 'Творительный',
    shortDe: 'Instr.',
    question: 'Womit? Mit wem?',
  },
  {
    id: 'prepositional',
    nameDe: 'Präpositiv',
    nameRu: 'Предложный',
    shortDe: 'Präp.',
    question: 'Worüber? Wo?',
  },
]

export const NUMBERS: { id: NumberId; nameDe: string; nameRu: string }[] = [
  { id: 'singular', nameDe: 'Singular', nameRu: 'ед. ч.' },
  { id: 'plural', nameDe: 'Plural', nameRu: 'мн. ч.' },
]

export const ALL_COMBOS: CaseSelection[] = CASES.flatMap((c) =>
  NUMBERS.map((n) => ({ caseId: c.id, number: n.id })),
)

/** Sensible defaults: skip nominative singular (often trivial) */
export const DEFAULT_COMBOS: CaseSelection[] = ALL_COMBOS.filter(
  (c) => !(c.caseId === 'nominative' && c.number === 'singular'),
)

export const DEFAULT_CASES: CaseId[] = CASES.map((c) => c.id).filter(
  (id) => id !== 'nominative',
)

export function caseLabel(caseId: CaseId, number: NumberId): string {
  const c = CASES.find((x) => x.id === caseId)!
  const n = NUMBERS.find((x) => x.id === number)!
  return `${c.nameDe} ${n.nameDe}`
}

export function caseShort(caseId: CaseId): string {
  return CASES.find((x) => x.id === caseId)!.shortDe
}

export function numberShort(number: NumberId): string {
  return number === 'singular' ? 'Sg.' : 'Pl.'
}

export function comboKey(c: CaseSelection): string {
  return `${c.caseId}:${c.number}`
}
