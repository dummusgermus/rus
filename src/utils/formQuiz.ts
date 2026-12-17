import { caseLabel } from '../data/cases'
import { filterByFreq, LEX_ADJECTIVES, LEX_NOUNS } from '../data/lexicon/load'
import type { LexAdjective, LexNoun } from '../data/lexicon/types'
import type {
  Animacy,
  CaseId,
  Gender,
  NumberId,
  SessionConfig,
  WordKind,
} from '../types'
import { displayLemma, normalizeRu } from './normalize'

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

export interface FullFormQuestion {
  kind: WordKind
  lemma: string
  meaningDe: string
  caseId: CaseId
  number: NumberId
  gender: Gender
  animacy: Animacy
  accepted: string[]
  choices: string[]
  promptCase: string
  tips: string[]
  explanation: string
}

export function nounForm(n: LexNoun, caseId: CaseId, number: NumberId): string[] | null {
  if (number === 'singular' && n.pluralOnly) return null
  if (number === 'plural' && n.singularOnly) return null
  const forms = n.forms[caseId]?.[number]
  return forms?.length ? forms : null
}

export function adjForm(
  a: LexAdjective,
  caseId: CaseId,
  number: NumberId,
  gender: Gender,
  animacy: Animacy,
): string[] | null {
  if (number === 'plural') {
    const block = a.forms.plural
    if (caseId === 'accusative') {
      return animacy === 'animate'
        ? block.accusative.pluralAnimate
        : block.accusative.pluralInanimate
    }
    const cell = block[caseId as Exclude<CaseId, 'accusative'>]
    return cell?.plural?.length ? cell.plural : null
  }

  const block = a.forms[gender]
  if (caseId === 'accusative') {
    if (gender === 'masculine') {
      const acc = block.accusative as {
        singularInanimate: string[]
        singularAnimate: string[]
      }
      return animacy === 'animate' ? acc.singularAnimate : acc.singularInanimate
    }
    const acc = block.accusative as { singular: string[] }
    return acc.singular?.length ? acc.singular : null
  }
  const cell = block[caseId as Exclude<CaseId, 'accusative'>]
  return cell?.singular?.length ? cell.singular : null
}

const ALL_CASES: CaseId[] = [
  'nominative',
  'genitive',
  'dative',
  'accusative',
  'instrumental',
  'prepositional',
]

function buildChoices(accepted: string[], distractors: string[], count = 4): string[] | null {
  const correctDisplay = accepted[0]!
  const acceptedNorm = new Set(accepted.map((a) => normalizeRu(a)))
  const pool = uniqueNormalized(distractors).filter((d) => !acceptedNorm.has(normalizeRu(d)))
  if (pool.length < 1) return null
  const take = Math.min(count - 1, pool.length)
  return shuffle([correctDisplay, ...shuffle(pool).slice(0, take)])
}

/** Only other forms of the same noun — never other lemmas. */
function nounSameLemmaDistractors(
  noun: LexNoun,
  caseId: CaseId,
  number: NumberId,
  accepted: string[],
): string[] {
  const acceptedNorm = new Set(accepted.map((a) => normalizeRu(a)))
  const out: string[] = []
  for (const c of ALL_CASES) {
    for (const num of ['singular', 'plural'] as NumberId[]) {
      if (c === caseId && num === number) continue
      const f = nounForm(noun, c, num)
      if (f) out.push(...f)
    }
  }
  return uniqueNormalized(out).filter((d) => !acceptedNorm.has(normalizeRu(d)))
}

/** Only other forms of the same adjective. */
function adjSameLemmaDistractors(
  adj: LexAdjective,
  caseId: CaseId,
  number: NumberId,
  gender: Gender,
  animacy: Animacy,
  accepted: string[],
): string[] {
  const acceptedNorm = new Set(accepted.map((a) => normalizeRu(a)))
  const out: string[] = []
  for (const g of ['masculine', 'feminine', 'neuter'] as Gender[]) {
    for (const c of ALL_CASES) {
      for (const an of ['animate', 'inanimate'] as Animacy[]) {
        if (number === 'singular' && g === gender && c === caseId && an === animacy) continue
        const f = adjForm(adj, c, 'singular', g, an)
        if (f) out.push(...f)
      }
    }
  }
  for (const c of ALL_CASES) {
    for (const an of ['animate', 'inanimate'] as Animacy[]) {
      if (number === 'plural' && c === caseId && an === animacy) continue
      const f = adjForm(adj, c, 'plural', 'masculine', an)
      if (f) out.push(...f)
    }
  }
  return uniqueNormalized(out).filter((d) => !acceptedNorm.has(normalizeRu(d)))
}

export function createNounFullFormQuestion(
  config: SessionConfig,
): FullFormQuestion | null {
  if (!config.enabledCombos.length) return null
  // Prefer true nouns: drop lemmas that are also adjectives (русский, греческий, …)
  const adjLemmas = new Set(LEX_ADJECTIVES.map((a) => a.lemma))
  const pool = filterByFreq(LEX_NOUNS, config.freqPool).filter(
    (n) => !adjLemmas.has(n.lemma),
  )
  if (!pool.length) return null

  for (let attempt = 0; attempt < 40; attempt++) {
    const combo = rand(config.enabledCombos)
    const candidates = pool.filter((n) => nounForm(n, combo.caseId, combo.number))
    if (!candidates.length) continue
    const noun = rand(candidates)
    const accepted = nounForm(noun, combo.caseId, combo.number)!
    const distractors = nounSameLemmaDistractors(
      noun,
      combo.caseId,
      combo.number,
      accepted,
    )
    const choices = buildChoices(accepted, distractors)
    if (!choices) continue
    return {
      kind: 'noun',
      lemma: displayLemma(noun),
      meaningDe: noun.meaningDe,
      caseId: combo.caseId,
      number: combo.number,
      gender: noun.gender,
      animacy: noun.animacy,
      accepted,
      choices,
      promptCase: caseLabel(combo.caseId, combo.number),
      tips: [
        noun.gender === 'masculine' ? 'maskulin' : noun.gender === 'feminine' ? 'feminin' : 'neutrum',
        noun.animacy === 'animate' ? 'belebt' : 'unbelebt',
      ],
      explanation: `${displayLemma(noun)} → ${accepted[0]}`,
    }
  }
  return null
}

export function createAdjFullFormQuestion(
  config: SessionConfig,
): FullFormQuestion | null {
  if (!config.enabledCombos.length) return null
  const pool = filterByFreq(LEX_ADJECTIVES, config.freqPool)
  if (!pool.length) return null

  for (let attempt = 0; attempt < 40; attempt++) {
    const combo = rand(config.enabledCombos)
    const gender: Gender = rand(['masculine', 'feminine', 'neuter'])
    const animacy: Animacy = Math.random() < 0.4 ? 'animate' : 'inanimate'
    const candidates = pool.filter((a) =>
      adjForm(a, combo.caseId, combo.number, gender, animacy),
    )
    if (!candidates.length) continue
    const adj = rand(candidates)
    const accepted = adjForm(adj, combo.caseId, combo.number, gender, animacy)!
    const distractors = adjSameLemmaDistractors(
      adj,
      combo.caseId,
      combo.number,
      gender,
      animacy,
      accepted,
    )
    const choices = buildChoices(accepted, distractors)
    if (!choices) continue
    const genderLabel =
      combo.number === 'plural'
        ? 'Plural'
        : gender === 'masculine'
          ? 'Maskulin'
          : gender === 'feminine'
            ? 'Feminin'
            : 'Neutrum'
    return {
      kind: 'adjective',
      lemma: displayLemma(adj),
      meaningDe: adj.meaningDe,
      caseId: combo.caseId,
      number: combo.number,
      gender,
      animacy,
      accepted,
      choices,
      promptCase: caseLabel(combo.caseId, combo.number),
      tips: [genderLabel, adj.paradigm === 'soft' ? 'weich' : 'hart', animacy === 'animate' ? 'belebt' : 'unbelebt'],
      explanation: `${displayLemma(adj)} (${genderLabel}) → ${accepted[0]}`,
    }
  }
  return null
}

export function createFullFormQuestion(
  config: SessionConfig,
  kind: WordKind,
): FullFormQuestion | null {
  return kind === 'noun'
    ? createNounFullFormQuestion(config)
    : createAdjFullFormQuestion(config)
}
