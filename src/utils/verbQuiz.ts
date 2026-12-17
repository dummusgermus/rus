import { filterByFreq, LEX_VERBS } from '../data/lexicon/load'
import type { LexVerb } from '../data/lexicon/types'
import type { FreqPoolId } from '../types'
import { displayLemma, normalizeRu } from './normalize'

export type VerbTense = 'present' | 'simpleFuture' | 'analyticFuture' | 'past'
export type VerbPerson = 'sg1' | 'sg2' | 'sg3' | 'pl1' | 'pl2' | 'pl3'
export type PastAgree = 'masculine' | 'feminine' | 'neuter' | 'plural'

export interface VerbSetup {
  tenses: VerbTense[]
  persons: VerbPerson[]
  pastAgrees: PastAgree[]
  aspects: Array<'imperfective' | 'perfective'>
  freqPool: FreqPoolId
  answerMode: 'fullForm' | 'fullFormType'
  questionLimit: number | null
  showTips: boolean
}

export interface VerbQuestion {
  lemma: string
  meaningDe: string
  aspect: 'imperfective' | 'perfective'
  tense: VerbTense
  promptLabel: string
  pronoun: string
  accepted: string[]
  choices: string[]
  tips: string[]
  explanation: string
}

const PERSON_LABEL: Record<VerbPerson, { pronoun: string; label: string }> = {
  sg1: { pronoun: 'я', label: '1. Sg.' },
  sg2: { pronoun: 'ты', label: '2. Sg.' },
  sg3: { pronoun: 'он/она/оно', label: '3. Sg.' },
  pl1: { pronoun: 'мы', label: '1. Pl.' },
  pl2: { pronoun: 'вы', label: '2. Pl.' },
  pl3: { pronoun: 'они', label: '3. Pl.' },
}

const PAST_LABEL: Record<PastAgree, { pronoun: string; label: string }> = {
  masculine: { pronoun: 'он', label: 'Vergangenheit · Maskulin' },
  feminine: { pronoun: 'она', label: 'Vergangenheit · Feminin' },
  neuter: { pronoun: 'оно', label: 'Vergangenheit · Neutrum' },
  plural: { pronoun: 'они', label: 'Vergangenheit · Plural' },
}

const BYT_FORMS: Record<VerbPerson, string> = {
  sg1: 'буду',
  sg2: 'будешь',
  sg3: 'будет',
  pl1: 'будем',
  pl2: 'будете',
  pl3: 'будут',
}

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

function unique(forms: string[]): string[] {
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

function buildChoices(accepted: string[], distractors: string[]): string[] | null {
  const correct = accepted[0]!
  const acc = new Set(accepted.map((a) => normalizeRu(a)))
  const pool = unique(distractors).filter((d) => !acc.has(normalizeRu(d)))
  if (pool.length < 1) return null
  const take = Math.min(3, pool.length)
  return shuffle([correct, ...shuffle(pool).slice(0, take)])
}

function tenseOk(verb: LexVerb, tense: VerbTense): boolean {
  if (tense === 'present') {
    return verb.aspect === 'imperfective' && !!verb.presfut && verb.lemma !== 'быть'
  }
  if (tense === 'simpleFuture') {
    return verb.aspect === 'perfective' && !!verb.presfut
  }
  if (tense === 'analyticFuture') {
    return verb.aspect === 'imperfective' && verb.lemma !== 'быть'
  }
  if (tense === 'past') {
    return !!verb.past
  }
  return false
}

export const DEFAULT_VERB_SETUP: VerbSetup = {
  tenses: ['present', 'past', 'simpleFuture', 'analyticFuture'],
  persons: ['sg1', 'sg2', 'sg3', 'pl1', 'pl2', 'pl3'],
  pastAgrees: ['masculine', 'feminine', 'neuter', 'plural'],
  aspects: ['imperfective', 'perfective'],
  freqPool: 'top3000',
  answerMode: 'fullForm',
  questionLimit: 10,
  showTips: false,
}

export function createVerbQuestion(setup: VerbSetup): VerbQuestion | null {
  const pool = filterByFreq(LEX_VERBS, setup.freqPool).filter((v) =>
    setup.aspects.includes(v.aspect),
  )
  if (!pool.length) return null

  for (let i = 0; i < 50; i++) {
    const tense = rand(setup.tenses)
    const candidates = pool.filter((v) => tenseOk(v, tense))
    if (!candidates.length) continue
    const verb = rand(candidates)

    if (tense === 'past') {
      const agree = rand(setup.pastAgrees)
      const accepted = verb.past![agree]
      if (!accepted?.length) continue
      // Same lemma only (other gender/number past forms)
      const distractors = [
        ...verb.past!.masculine,
        ...verb.past!.feminine,
        ...verb.past!.neuter,
        ...verb.past!.plural,
      ]
      if (verb.presfut) {
        for (const p of Object.keys(verb.presfut) as VerbPerson[]) {
          distractors.push(...verb.presfut[p])
        }
      }
      const choices = buildChoices(accepted, distractors)
      if (!choices) continue
      const meta = PAST_LABEL[agree]
      return {
        lemma: displayLemma(verb),
        meaningDe: verb.meaningDe,
        aspect: verb.aspect,
        tense,
        promptLabel: meta.label,
        pronoun: meta.pronoun,
        accepted,
        choices,
        tips: [verb.aspect === 'perfective' ? 'vollendet' : 'unvollendet'],
        explanation: `${meta.pronoun} ${accepted[0]}`,
      }
    }

    const person = rand(setup.persons)
    const meta = PERSON_LABEL[person]
    let accepted: string[]
    let explanationExtra = ''

    if (tense === 'analyticFuture') {
      accepted = [`${BYT_FORMS[person]} ${displayLemma(verb)}`]
      explanationExtra = 'аналитическое будущее: быть + Infinitiv'
    } else {
      accepted = verb.presfut![person]
      if (!accepted?.length) continue
    }

    const distractors: string[] = []
    if (tense === 'analyticFuture') {
      for (const p of Object.keys(BYT_FORMS) as VerbPerson[]) {
        distractors.push(`${BYT_FORMS[p]} ${displayLemma(verb)}`)
      }
      if (verb.presfut) distractors.push(...Object.values(verb.presfut).flat())
    } else if (verb.presfut) {
      for (const p of Object.keys(verb.presfut) as VerbPerson[]) {
        distractors.push(...verb.presfut[p])
      }
      if (verb.past) {
        distractors.push(
          ...verb.past.masculine,
          ...verb.past.feminine,
          ...verb.past.neuter,
          ...verb.past.plural,
        )
      }
    }

    const choices = buildChoices(accepted, distractors)
    if (!choices) continue

    const tenseDe =
      tense === 'present'
        ? 'Präsens'
        : tense === 'simpleFuture'
          ? 'Einfaches Futur'
          : 'Analytisches Futur'

    return {
      lemma: displayLemma(verb),
      meaningDe: verb.meaningDe,
      aspect: verb.aspect,
      tense,
      promptLabel: `${tenseDe} · ${meta.label}`,
      pronoun: meta.pronoun,
      accepted,
      choices,
      tips: [
        verb.aspect === 'perfective' ? 'vollendet' : 'unvollendet',
        explanationExtra || tenseDe,
      ].filter(Boolean),
      explanation: `${meta.pronoun} ${accepted[0]}${explanationExtra ? ` — ${explanationExtra}` : ''}`,
    }
  }
  return null
}
