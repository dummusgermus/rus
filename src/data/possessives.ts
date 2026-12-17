import type { Animacy, CaseId, Gender, NumberId } from '../types'

/** Hand-checked possessive paradigms used in phrase drills. */
export type PossessiveLemma = 'мой' | 'твой' | 'наш' | 'ваш'

type Cell = string[]

interface PossessiveParadigm {
  lemma: PossessiveLemma
  meaningDe: string
  masculine: Record<CaseId, Cell | { inanimate: Cell; animate: Cell }>
  feminine: Record<CaseId, Cell>
  neuter: Record<CaseId, Cell>
  plural: Record<CaseId, Cell | { inanimate: Cell; animate: Cell }>
}

const MOY: PossessiveParadigm = {
  lemma: 'мой',
  meaningDe: 'mein',
  masculine: {
    nominative: ['мой'],
    genitive: ['моего'],
    dative: ['моему'],
    accusative: { inanimate: ['мой'], animate: ['моего'] },
    instrumental: ['моим'],
    prepositional: ['моём', 'моем'],
  },
  feminine: {
    nominative: ['моя'],
    genitive: ['моей'],
    dative: ['моей'],
    accusative: ['мою'],
    instrumental: ['моей', 'моею'],
    prepositional: ['моей'],
  },
  neuter: {
    nominative: ['моё', 'мое'],
    genitive: ['моего'],
    dative: ['моему'],
    accusative: ['моё', 'мое'],
    instrumental: ['моим'],
    prepositional: ['моём', 'моем'],
  },
  plural: {
    nominative: ['мои'],
    genitive: ['моих'],
    dative: ['моим'],
    accusative: { inanimate: ['мои'], animate: ['моих'] },
    instrumental: ['моими'],
    prepositional: ['моих'],
  },
}

const TVOY: PossessiveParadigm = {
  lemma: 'твой',
  meaningDe: 'dein',
  masculine: {
    nominative: ['твой'],
    genitive: ['твоего'],
    dative: ['твоему'],
    accusative: { inanimate: ['твой'], animate: ['твоего'] },
    instrumental: ['твоим'],
    prepositional: ['твоём', 'твоем'],
  },
  feminine: {
    nominative: ['твоя'],
    genitive: ['твоей'],
    dative: ['твоей'],
    accusative: ['твою'],
    instrumental: ['твоей', 'твоею'],
    prepositional: ['твоей'],
  },
  neuter: {
    nominative: ['твоё', 'твое'],
    genitive: ['твоего'],
    dative: ['твоему'],
    accusative: ['твоё', 'твое'],
    instrumental: ['твоим'],
    prepositional: ['твоём', 'твоем'],
  },
  plural: {
    nominative: ['твои'],
    genitive: ['твоих'],
    dative: ['твоим'],
    accusative: { inanimate: ['твои'], animate: ['твоих'] },
    instrumental: ['твоими'],
    prepositional: ['твоих'],
  },
}

export const POSSESSIVES: PossessiveParadigm[] = [MOY, TVOY]

function resolveCell(
  cell: Cell | { inanimate: Cell; animate: Cell },
  animacy: Animacy,
): Cell {
  if (Array.isArray(cell)) return cell
  return animacy === 'animate' ? cell.animate : cell.inanimate
}

export function possessiveForms(
  lemma: PossessiveLemma,
  caseId: CaseId,
  number: NumberId,
  gender: Gender,
  animacy: Animacy,
): string[] | null {
  const p = POSSESSIVES.find((x) => x.lemma === lemma)
  if (!p) return null
  if (number === 'plural') {
    const cell = p.plural[caseId]
    const forms = resolveCell(cell, animacy)
    return forms.length ? forms : null
  }
  const block = p[gender]
  const cell = block[caseId]
  if (gender === 'masculine' && caseId === 'accusative') {
    const forms = resolveCell(cell as { inanimate: Cell; animate: Cell }, animacy)
    return forms.length ? forms : null
  }
  const forms = cell as Cell
  return forms.length ? forms : null
}
