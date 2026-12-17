import { caseLabel } from '../data/cases'
import { filterByFreq, LEX_ADJECTIVES, LEX_NOUNS } from '../data/lexicon/load'
import type { LexAdjective, LexNoun } from '../data/lexicon/types'
import {
  POSSESSIVES,
  possessiveForms,
  type PossessiveLemma,
} from '../data/possessives'
import type { CaseId, NumberId, SessionConfig } from '../types'
import { adjForm, nounForm } from './formQuiz'
import { displayLemma, normalizeRu } from './normalize'

export type PhraseKind = 'adjNoun' | 'possAdjNoun'

/** Preferred adjectives that combine naturally with many nouns. */
const PREFERRED_ADJ_LEMMAS = [
  'новый',
  'хороший',
  'большой',
  'маленький',
  'старый',
  'молодой',
  'русский',
  'белый',
  'чёрный',
  'красный',
  'синий',
  'зелёный',
  'интересный',
  'важный',
  'первый',
  'последний',
  'главный',
  'простой',
  'дорогой',
  'красивый',
]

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

function uniqueNormalized(forms: string[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const f of forms) {
    const n = normalizeRu(f)
    if (!n || seen.has(n)) continue
    seen.add(n)
    out.push(f)
  }
  return out
}

function cartesianPhrases(...parts: string[][]): string[] {
  let acc = ['']
  for (const forms of parts) {
    const next: string[] = []
    for (const prefix of acc) {
      for (const f of forms) {
        next.push(prefix ? `${prefix} ${f}` : f)
      }
    }
    acc = next
  }
  return uniqueNormalized(acc)
}

export interface PhraseQuestion {
  caseId: CaseId
  number: NumberId
  lemmaPhrase: string
  meaningDe: string
  accepted: string[]
  choices: string[]
  promptCase: string
  tips: string[]
  explanation: string
  nounLemma: string
  adjLemma: string
  skillTag: string
  kind: PhraseKind
}

const ALL_CASES: CaseId[] = [
  'nominative',
  'genitive',
  'dative',
  'accusative',
  'instrumental',
  'prepositional',
]

/**
 * Distractors keep the same lemmas; only case/number agreement changes.
 * Never swap in a different noun/adjective — that would make the answer trivial.
 */
function adjNounSameLemmaDistractors(
  adj: LexAdjective,
  noun: LexNoun,
  caseId: CaseId,
  number: NumberId,
  accepted: string[],
): string[] {
  const acceptedNorm = new Set(accepted.map((a) => normalizeRu(a)))
  const out: string[] = []

  for (const otherCase of ALL_CASES) {
    if (otherCase === caseId) continue
    const af = adjForm(adj, otherCase, number, noun.gender, noun.animacy)
    const nf = nounForm(noun, otherCase, number)
    if (af?.length && nf?.length) out.push(`${af[0]} ${nf[0]}`)
  }

  // Partial mismatch: wrong case on adj, correct noun form (common learner error)
  const correctNf = nounForm(noun, caseId, number)
  if (correctNf?.length) {
    for (const otherCase of ALL_CASES) {
      if (otherCase === caseId) continue
      const af = adjForm(adj, otherCase, number, noun.gender, noun.animacy)
      if (af?.length) out.push(`${af[0]} ${correctNf[0]}`)
    }
  }

  // Other number, same case (if both forms exist)
  const otherNumber: NumberId = number === 'singular' ? 'plural' : 'singular'
  if (!(otherNumber === 'singular' && noun.pluralOnly) && !(otherNumber === 'plural' && noun.singularOnly)) {
    const af = adjForm(adj, caseId, otherNumber, noun.gender, noun.animacy)
    const nf = nounForm(noun, caseId, otherNumber)
    if (af?.length && nf?.length) out.push(`${af[0]} ${nf[0]}`)
  }

  return uniqueNormalized(out).filter((d) => !acceptedNorm.has(normalizeRu(d)))
}

function possAdjNounSameLemmaDistractors(
  possLemma: PossessiveLemma,
  adj: LexAdjective,
  noun: LexNoun,
  caseId: CaseId,
  number: NumberId,
  accepted: string[],
): string[] {
  const acceptedNorm = new Set(accepted.map((a) => normalizeRu(a)))
  const out: string[] = []

  for (const otherCase of ALL_CASES) {
    if (otherCase === caseId) continue
    const pf = possessiveForms(possLemma, otherCase, number, noun.gender, noun.animacy)
    const af = adjForm(adj, otherCase, number, noun.gender, noun.animacy)
    const nf = nounForm(noun, otherCase, number)
    if (pf?.length && af?.length && nf?.length) {
      out.push(`${pf[0]} ${af[0]} ${nf[0]}`)
    }
  }

  const otherNumber: NumberId = number === 'singular' ? 'plural' : 'singular'
  if (!(otherNumber === 'singular' && noun.pluralOnly) && !(otherNumber === 'plural' && noun.singularOnly)) {
    const pf = possessiveForms(possLemma, caseId, otherNumber, noun.gender, noun.animacy)
    const af = adjForm(adj, caseId, otherNumber, noun.gender, noun.animacy)
    const nf = nounForm(noun, caseId, otherNumber)
    if (pf?.length && af?.length && nf?.length) {
      out.push(`${pf[0]} ${af[0]} ${nf[0]}`)
    }
  }

  return uniqueNormalized(out).filter((d) => !acceptedNorm.has(normalizeRu(d)))
}

function pickChoices(accepted: string[], distractors: string[], count = 4): string[] | null {
  if (!accepted.length || distractors.length < 1) return null
  const take = Math.min(count - 1, distractors.length)
  if (take < 1) return null
  return shuffle([accepted[0]!, ...shuffle(distractors).slice(0, take)])
}

export function createAdjNounPhraseQuestion(
  config: SessionConfig,
): PhraseQuestion | null {
  if (!config.enabledCombos.length) return null
  const adjLemmas = new Set(LEX_ADJECTIVES.map((a) => a.lemma))
  const nounPool = filterByFreq(LEX_NOUNS, config.freqPool).filter(
    (n) => !n.pluralOnly && !adjLemmas.has(n.lemma),
  )
  const adjAll = filterByFreq(LEX_ADJECTIVES, config.freqPool)
  const preferred = adjAll.filter((a) => PREFERRED_ADJ_LEMMAS.includes(a.lemma))
  const adjPool = preferred.length >= 4 ? preferred : adjAll
  if (!nounPool.length || !adjPool.length) return null

  for (let attempt = 0; attempt < 50; attempt++) {
    const combo = rand(config.enabledCombos)
    const nounCandidates = nounPool.filter((n) => {
      if (combo.number === 'singular' && n.pluralOnly) return false
      if (combo.number === 'plural' && n.singularOnly) return false
      return Boolean(nounForm(n, combo.caseId, combo.number))
    })
    if (!nounCandidates.length) continue
    const noun = rand(nounCandidates)
    const nf = nounForm(noun, combo.caseId, combo.number)!
    const adjCandidates = adjPool.filter((a) =>
      adjForm(a, combo.caseId, combo.number, noun.gender, noun.animacy),
    )
    if (!adjCandidates.length) continue
    const adj = rand(adjCandidates)
    const af = adjForm(adj, combo.caseId, combo.number, noun.gender, noun.animacy)!
    const accepted = cartesianPhrases(af, nf)
    if (!accepted.length) continue

    const pool = adjNounSameLemmaDistractors(adj, noun, combo.caseId, combo.number, accepted)
    const choices = pickChoices(accepted, pool)
    if (!choices) continue

    const genderLabel =
      combo.number === 'plural'
        ? 'Plural'
        : noun.gender === 'masculine'
          ? 'maskulin'
          : noun.gender === 'feminine'
            ? 'feminin'
            : 'neutrum'

    return {
      caseId: combo.caseId,
      number: combo.number,
      lemmaPhrase: `${displayLemma(adj)} ${displayLemma(noun)}`,
      meaningDe: `${adj.meaningDe} · ${noun.meaningDe}`,
      accepted,
      choices,
      promptCase: caseLabel(combo.caseId, combo.number),
      tips: [genderLabel, noun.animacy === 'animate' ? 'belebt' : 'unbelebt'],
      explanation: `${displayLemma(adj)} ${displayLemma(noun)} → ${accepted[0]}`,
      nounLemma: noun.lemma,
      adjLemma: adj.lemma,
      skillTag: 'phrase.adj_noun',
      kind: 'adjNoun',
    }
  }
  return null
}

export function createPossAdjNounPhraseQuestion(
  config: SessionConfig,
): PhraseQuestion | null {
  if (!config.enabledCombos.length) return null
  const adjLemmas = new Set(LEX_ADJECTIVES.map((a) => a.lemma))
  const nounPool = filterByFreq(LEX_NOUNS, config.freqPool).filter(
    (n) => !n.pluralOnly && !adjLemmas.has(n.lemma),
  )
  const adjAll = filterByFreq(LEX_ADJECTIVES, config.freqPool)
  const preferred = adjAll.filter((a) => PREFERRED_ADJ_LEMMAS.includes(a.lemma))
  const adjPool = preferred.length >= 4 ? preferred : adjAll
  if (!nounPool.length || !adjPool.length) return null

  for (let attempt = 0; attempt < 50; attempt++) {
    const combo = rand(config.enabledCombos)
    const poss = rand(POSSESSIVES)
    const nounCandidates = nounPool.filter((n) => {
      if (combo.number === 'singular' && n.pluralOnly) return false
      if (combo.number === 'plural' && n.singularOnly) return false
      return Boolean(nounForm(n, combo.caseId, combo.number))
    })
    if (!nounCandidates.length) continue
    const noun = rand(nounCandidates)
    const pf = possessiveForms(
      poss.lemma as PossessiveLemma,
      combo.caseId,
      combo.number,
      noun.gender,
      noun.animacy,
    )
    const adjCandidates = adjPool.filter((a) =>
      adjForm(a, combo.caseId, combo.number, noun.gender, noun.animacy),
    )
    if (!pf?.length || !adjCandidates.length) continue
    const adj = rand(adjCandidates)
    const adjF = adjForm(adj, combo.caseId, combo.number, noun.gender, noun.animacy)!
    const nf = nounForm(noun, combo.caseId, combo.number)!
    const accepted = cartesianPhrases(pf, adjF, nf)
    if (!accepted.length) continue

    const pool = possAdjNounSameLemmaDistractors(
      poss.lemma as PossessiveLemma,
      adj,
      noun,
      combo.caseId,
      combo.number,
      accepted,
    )
    const choices = pickChoices(accepted, pool)
    if (!choices) continue

    const genderLabel =
      combo.number === 'plural'
        ? 'Plural'
        : noun.gender === 'masculine'
          ? 'maskulin'
          : noun.gender === 'feminine'
            ? 'feminin'
            : 'neutrum'

    return {
      caseId: combo.caseId,
      number: combo.number,
      lemmaPhrase: `${poss.lemma} ${displayLemma(adj)} ${displayLemma(noun)}`,
      meaningDe: `${poss.meaningDe} · ${adj.meaningDe} · ${noun.meaningDe}`,
      accepted,
      choices,
      promptCase: caseLabel(combo.caseId, combo.number),
      tips: [genderLabel, noun.animacy === 'animate' ? 'belebt' : 'unbelebt'],
      explanation: `${poss.lemma} ${displayLemma(adj)} ${displayLemma(noun)} → ${accepted[0]}`,
      nounLemma: noun.lemma,
      adjLemma: adj.lemma,
      skillTag: 'phrase.poss_adj_noun',
      kind: 'possAdjNoun',
    }
  }
  return null
}

export function createPhraseQuestion(
  config: SessionConfig,
  kind: PhraseKind,
): PhraseQuestion | null {
  return kind === 'possAdjNoun'
    ? createPossAdjNounPhraseQuestion(config)
    : createAdjNounPhraseQuestion(config)
}

/** Resolve a specific adj+noun phrase for tests / curated checks. */
export function declineAdjNoun(
  adjLemma: string,
  nounLemma: string,
  caseId: CaseId,
  number: NumberId,
): string[] | null {
  const adj = LEX_ADJECTIVES.find((a) => a.lemma === adjLemma)
  const noun = LEX_NOUNS.find((n) => n.lemma === nounLemma)
  if (!adj || !noun) return null
  const af = adjForm(adj, caseId, number, noun.gender, noun.animacy)
  const nf = nounForm(noun, caseId, number)
  if (!af?.length || !nf?.length) return null
  return cartesianPhrases(af, nf)
}

export function declinePossAdjNoun(
  poss: PossessiveLemma,
  adjLemma: string,
  nounLemma: string,
  caseId: CaseId,
  number: NumberId,
): string[] | null {
  const adj = LEX_ADJECTIVES.find((a) => a.lemma === adjLemma)
  const noun = LEX_NOUNS.find((n) => n.lemma === nounLemma)
  if (!adj || !noun) return null
  const pf = possessiveForms(poss, caseId, number, noun.gender, noun.animacy)
  const af = adjForm(adj, caseId, number, noun.gender, noun.animacy)
  const nf = nounForm(noun, caseId, number)
  if (!pf?.length || !af?.length || !nf?.length) return null
  return cartesianPhrases(pf, af, nf)
}
