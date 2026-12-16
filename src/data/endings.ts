import type { AdjParadigm, Animacy, CaseId, Gender, NounParadigm, NumberId } from '../types'

type EndingTable = Record<CaseId, Record<NumberId, string>>

/** Canonical noun endings by paradigm (without stem). Empty string = zero ending. */
export const NOUN_ENDINGS: Record<NounParadigm, EndingTable> = {
  m_hard: {
    nominative: { singular: '', plural: 'ы' },
    genitive: { singular: 'а', plural: 'ов' },
    dative: { singular: 'у', plural: 'ам' },
    accusative: { singular: '', plural: 'ы' }, // overridden by animacy
    instrumental: { singular: 'ом', plural: 'ами' },
    prepositional: { singular: 'е', plural: 'ах' },
  },
  m_soft: {
    nominative: { singular: 'ь', plural: 'и' },
    genitive: { singular: 'я', plural: 'ей' },
    dative: { singular: 'ю', plural: 'ям' },
    accusative: { singular: 'ь', plural: 'и' },
    instrumental: { singular: 'ем', plural: 'ями' },
    prepositional: { singular: 'е', plural: 'ях' },
  },
  m_ij: {
    nominative: { singular: 'й', plural: 'и' },
    genitive: { singular: 'я', plural: 'ев' },
    dative: { singular: 'ю', plural: 'ям' },
    accusative: { singular: 'й', plural: 'и' },
    instrumental: { singular: 'ем', plural: 'ями' },
    prepositional: { singular: 'е', plural: 'ях' },
  },
  f_a: {
    nominative: { singular: 'а', plural: 'ы' },
    genitive: { singular: 'ы', plural: '' },
    dative: { singular: 'е', plural: 'ам' },
    accusative: { singular: 'у', plural: 'ы' },
    instrumental: { singular: 'ой', plural: 'ами' },
    prepositional: { singular: 'е', plural: 'ах' },
  },
  f_ya: {
    nominative: { singular: 'я', plural: 'и' },
    genitive: { singular: 'и', plural: 'ь' },
    dative: { singular: 'е', plural: 'ям' },
    accusative: { singular: 'ю', plural: 'и' },
    instrumental: { singular: 'ей', plural: 'ями' },
    prepositional: { singular: 'е', plural: 'ях' },
  },
  f_soft: {
    nominative: { singular: 'ь', plural: 'и' },
    genitive: { singular: 'и', plural: 'ей' },
    dative: { singular: 'и', plural: 'ям' },
    accusative: { singular: 'ь', plural: 'и' },
    instrumental: { singular: 'ью', plural: 'ями' },
    prepositional: { singular: 'и', plural: 'ях' },
  },
  n_o: {
    nominative: { singular: 'о', plural: 'а' },
    genitive: { singular: 'а', plural: '' },
    dative: { singular: 'у', plural: 'ам' },
    accusative: { singular: 'о', plural: 'а' },
    instrumental: { singular: 'ом', plural: 'ами' },
    prepositional: { singular: 'е', plural: 'ах' },
  },
  n_e: {
    nominative: { singular: 'е', plural: 'я' },
    genitive: { singular: 'я', plural: 'ей' },
    dative: { singular: 'ю', plural: 'ям' },
    accusative: { singular: 'е', plural: 'я' },
    instrumental: { singular: 'ем', plural: 'ями' },
    prepositional: { singular: 'е', plural: 'ях' },
  },
  n_ie: {
    nominative: { singular: 'е', plural: 'я' },
    genitive: { singular: 'я', plural: 'й' },
    dative: { singular: 'ю', plural: 'ям' },
    accusative: { singular: 'е', plural: 'я' },
    instrumental: { singular: 'ем', plural: 'ями' },
    prepositional: { singular: 'и', plural: 'ях' },
  },
}

/** Hard adjective endings (новый): keyed by gender for singular, plural separate */
export const ADJ_HARD: Record<Gender | 'plural', EndingTable> = {
  masculine: {
    nominative: { singular: 'ый', plural: 'ые' },
    genitive: { singular: 'ого', plural: 'ых' },
    dative: { singular: 'ому', plural: 'ым' },
    accusative: { singular: 'ый', plural: 'ые' },
    instrumental: { singular: 'ым', plural: 'ыми' },
    prepositional: { singular: 'ом', plural: 'ых' },
  },
  feminine: {
    nominative: { singular: 'ая', plural: 'ые' },
    genitive: { singular: 'ой', plural: 'ых' },
    dative: { singular: 'ой', plural: 'ым' },
    accusative: { singular: 'ую', plural: 'ые' },
    instrumental: { singular: 'ой', plural: 'ыми' },
    prepositional: { singular: 'ой', plural: 'ых' },
  },
  neuter: {
    nominative: { singular: 'ое', plural: 'ые' },
    genitive: { singular: 'ого', plural: 'ых' },
    dative: { singular: 'ому', plural: 'ым' },
    accusative: { singular: 'ое', plural: 'ые' },
    instrumental: { singular: 'ым', plural: 'ыми' },
    prepositional: { singular: 'ом', plural: 'ых' },
  },
  plural: {
    nominative: { singular: 'ые', plural: 'ые' },
    genitive: { singular: 'ых', plural: 'ых' },
    dative: { singular: 'ым', plural: 'ым' },
    accusative: { singular: 'ые', plural: 'ые' },
    instrumental: { singular: 'ыми', plural: 'ыми' },
    prepositional: { singular: 'ых', plural: 'ых' },
  },
}

export const ADJ_SOFT: Record<Gender | 'plural', EndingTable> = {
  masculine: {
    nominative: { singular: 'ий', plural: 'ие' },
    genitive: { singular: 'его', plural: 'их' },
    dative: { singular: 'ему', plural: 'им' },
    accusative: { singular: 'ий', plural: 'ие' },
    instrumental: { singular: 'им', plural: 'ими' },
    prepositional: { singular: 'ем', plural: 'их' },
  },
  feminine: {
    nominative: { singular: 'яя', plural: 'ие' },
    genitive: { singular: 'ей', plural: 'их' },
    dative: { singular: 'ей', plural: 'им' },
    accusative: { singular: 'юю', plural: 'ие' },
    instrumental: { singular: 'ей', plural: 'ими' },
    prepositional: { singular: 'ей', plural: 'их' },
  },
  neuter: {
    nominative: { singular: 'ее', plural: 'ие' },
    genitive: { singular: 'его', plural: 'их' },
    dative: { singular: 'ему', plural: 'им' },
    accusative: { singular: 'ее', plural: 'ие' },
    instrumental: { singular: 'им', plural: 'ими' },
    prepositional: { singular: 'ем', plural: 'их' },
  },
  plural: {
    nominative: { singular: 'ие', plural: 'ие' },
    genitive: { singular: 'их', plural: 'их' },
    dative: { singular: 'им', plural: 'им' },
    accusative: { singular: 'ие', plural: 'ие' },
    instrumental: { singular: 'ими', plural: 'ими' },
    prepositional: { singular: 'их', plural: 'их' },
  },
}

export function getNounEnding(
  paradigm: NounParadigm,
  caseId: CaseId,
  number: NumberId,
  animacy: Animacy,
  gender: Gender,
): string {
  const table = NOUN_ENDINGS[paradigm]
  let ending = table[caseId][number]

  // Accusative = Genitive for animate masculines (sg) and all animate plurals
  if (caseId === 'accusative') {
    if (number === 'singular' && gender === 'masculine' && animacy === 'animate') {
      ending = table.genitive.singular
    } else if (number === 'plural' && animacy === 'animate') {
      ending = table.genitive.plural
    }
  }

  return ending
}

export function getAdjEnding(
  paradigm: AdjParadigm,
  caseId: CaseId,
  number: NumberId,
  gender: Gender,
  animacy: Animacy,
): string {
  const tables = paradigm === 'hard' ? ADJ_HARD : ADJ_SOFT
  const key: Gender | 'plural' = number === 'plural' ? 'plural' : gender
  let ending = tables[key][caseId][number === 'plural' ? 'plural' : 'singular']

  if (caseId === 'accusative') {
    if (number === 'singular' && gender === 'masculine') {
      ending =
        animacy === 'animate'
          ? tables.masculine.genitive.singular
          : tables.masculine.nominative.singular
    } else if (number === 'plural') {
      ending =
        animacy === 'animate'
          ? tables.plural.genitive.plural
          : tables.plural.nominative.plural
    }
  }

  return ending
}

/** Distractor pool for ending quizzes */
export const COMMON_NOUN_ENDINGS = [
  '', 'а', 'я', 'у', 'ю', 'е', 'и', 'ы', 'о',
  'ом', 'ем', 'ой', 'ей', 'ью',
  'ов', 'ев', 'ей', 'ам', 'ям', 'ами', 'ями', 'ах', 'ях',
]

export const COMMON_ADJ_ENDINGS = [
  'ый', 'ий', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие',
  'ого', 'его', 'ой', 'ей', 'ому', 'ему',
  'ую', 'юю', 'ым', 'им', 'ом', 'ем',
  'ых', 'их', 'ыми', 'ими',
]
