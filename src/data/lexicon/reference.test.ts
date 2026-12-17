import { describe, expect, it } from 'vitest'
import { formsMatch, normalizeRu, stripStress } from '../../utils/normalize'
import { createNounFullFormQuestion } from '../../utils/formQuiz'
import {
  createAdjNounPhraseQuestion,
  declineAdjNoun,
  declinePossAdjNoun,
} from '../../utils/phraseQuiz'
import { createVerbQuestion, DEFAULT_VERB_SETUP } from '../../utils/verbQuiz'
import { GOVERNMENT } from '../government'
import { PRONOUN_FORMS } from '../pronouns'
import type { SessionConfig } from '../../types'
import { LEX_ADJECTIVES, LEX_NOUNS, LEX_VERBS } from './load'

function noun(lemma: string) {
  return LEX_NOUNS.find((n) => n.lemma === lemma)
}

function verb(lemma: string) {
  return LEX_VERBS.find((v) => v.lemma === lemma)
}

function hasBare(forms: string[] | undefined, bare: string) {
  return Boolean(forms?.some((f) => stripStress(f) === bare))
}

describe('OpenRussian reference forms', () => {
  it('irregular noun plurals', () => {
    expect(hasBare(noun('книга')?.forms.genitive.plural, 'книг')).toBe(true)
    expect(hasBare(noun('окно')?.forms.genitive.plural, 'окон')).toBe(true)
    expect(hasBare(noun('друг')?.forms.genitive.plural, 'друзей')).toBe(true)
    expect(hasBare(noun('ребёнок')?.forms.genitive.plural, 'детей')).toBe(true)
  })

  it('keeps stress marks on dictionary forms', () => {
    expect(noun('книга')?.accented).toBe('кни́га')
    expect(hasBare(noun('человек')?.forms.nominative.singular, 'человек')).toBe(true)
    expect(noun('человек')?.forms.nominative.singular?.[0]).toContain('\u0301')
  })

  it('animacy accusative', () => {
    expect(hasBare(noun('стол')?.forms.accusative.singular, 'стол')).toBe(true)
    expect(hasBare(noun('студент')?.forms.accusative.singular, 'студента')).toBe(true)
    expect(noun('стол')?.forms.accusative.plural).toBeTruthy()
    expect(hasBare(noun('студент')?.forms.accusative.plural, 'студентов')).toBe(true)
  })

  it('verb conjugations', () => {
    expect(hasBare(verb('писать')?.presfut?.sg2, 'пишешь')).toBe(true)
    expect(hasBare(verb('написать')?.presfut?.pl1, 'напишем')).toBe(true)
    expect(hasBare(verb('читать')?.past?.feminine, 'читала')).toBe(true)
    expect(hasBare(verb('идти')?.past?.masculine, 'шёл')).toBe(true)
    expect(hasBare(verb('учиться')?.presfut?.sg1, 'учусь')).toBe(true)
    expect(verb('написать')?.aspect).toBe('perfective')
  })
})

describe('adj + noun phrases from lexicon', () => {
  it('matches plan reference phrases', () => {
    expect(
      declineAdjNoun('новый', 'стол', 'accusative', 'singular')?.some((p) =>
        formsMatch(p, ['новый стол']),
      ),
    ).toBe(true)
    expect(
      declineAdjNoun('новый', 'студент', 'accusative', 'singular')?.some((p) =>
        formsMatch(p, ['нового студента']),
      ),
    ).toBe(true)
    const pl = declineAdjNoun('новый', 'студент', 'accusative', 'plural')
    expect(pl?.some((p) => normalizeRu(p) === normalizeRu('новых студентов'))).toBe(true)
    expect(
      declineAdjNoun('новый', 'книга', 'instrumental', 'singular')?.some((p) =>
        formsMatch(p, ['новой книгой']),
      ),
    ).toBe(true)
    expect(
      declinePossAdjNoun('мой', 'новый', 'окно', 'genitive', 'singular')?.some((p) =>
        formsMatch(p, ['моего нового окна']),
      ),
    ).toBe(true)
  })
})

describe('pronoun curated forms', () => {
  it('я instrumental accepts variants', () => {
    const item = PRONOUN_FORMS.find((p) => p.id === 'ja-ins')
    expect(item?.forms).toEqual(expect.arrayContaining(['мной', 'мною']))
  })

  it('n-forms after prepositions', () => {
    const on = PRONOUN_FORMS.find((p) => p.id === 'on-gen')
    expect(on?.afterPrep?.у).toContain('него')
    const ona = PRONOUN_FORMS.find((p) => p.id === 'ona-dat')
    expect(ona?.afterPrep?.к).toContain('ней')
  })

  it('себя has no nominative entries', () => {
    expect(
      PRONOUN_FORMS.filter((p) => p.lemma === 'себя' && p.caseId === 'nominative'),
    ).toHaveLength(0)
  })
})

describe('government patterns', () => {
  it('covers key verbs from the plan', () => {
    const byVerb = Object.fromEntries(GOVERNMENT.map((g) => [g.verb, g]))
    expect(byVerb['помогать']?.correctCase).toBe('dative')
    expect(byVerb['интересоваться']?.correctCase).toBe('instrumental')
    expect(byVerb['бояться']?.correctCase).toBe('genitive')
    expect(byVerb['думать']?.correctCase).toBe('prepositional')
    expect(byVerb['зависеть']?.correctCase).toBe('genitive')
  })
})

describe('generators', () => {
  const cfg: SessionConfig = {
    enabledCombos: [
      { caseId: 'genitive', number: 'plural' },
      { caseId: 'accusative', number: 'singular' },
      { caseId: 'instrumental', number: 'singular' },
    ],
    enabledCases: ['genitive', 'accusative', 'instrumental'],
    questionLimit: 10,
    showTips: false,
    answerMode: 'fullForm',
    freqPool: 'all',
  }

  it('noun full-form questions have valid answers', () => {
    for (let i = 0; i < 40; i++) {
      const q = createNounFullFormQuestion(cfg)
      expect(q).not.toBeNull()
      expect(q!.accepted.length).toBeGreaterThan(0)
      expect(q!.choices.some((c) => normalizeRu(c) === normalizeRu(q!.accepted[0]!))).toBe(
        true,
      )
    }
  })

  it('noun distractors stay on the same lemma; no adj-noun overlaps', () => {
    expect(LEX_NOUNS.some((n) => n.lemma === 'греческий')).toBe(false)
    for (let i = 0; i < 30; i++) {
      const q = createNounFullFormQuestion(cfg)
      expect(q).not.toBeNull()
      const noun = LEX_NOUNS.find((n) => n.lemma === stripStress(q!.lemma))!
      const surfaces = new Set<string>()
      for (const caseId of [
        'nominative',
        'genitive',
        'dative',
        'accusative',
        'instrumental',
        'prepositional',
      ] as const) {
        for (const num of ['singular', 'plural'] as const) {
          for (const f of noun.forms[caseId]?.[num] ?? []) surfaces.add(normalizeRu(f))
        }
      }
      for (const choice of q!.choices) {
        expect(surfaces.has(normalizeRu(choice))).toBe(true)
      }
    }
  })

  it('phrase questions have valid answers', () => {
    expect(LEX_ADJECTIVES.length).toBeGreaterThan(10)
    for (let i = 0; i < 40; i++) {
      const q = createAdjNounPhraseQuestion(cfg)
      expect(q).not.toBeNull()
      expect(q!.accepted[0]).toMatch(/\s/)
      expect(q!.choices.some((c) => formsMatch(c, q!.accepted))).toBe(true)
    }
  })

  it('phrase distractors keep the same noun lemma forms', () => {
    for (let i = 0; i < 30; i++) {
      const q = createAdjNounPhraseQuestion(cfg)
      expect(q).not.toBeNull()
      const noun = LEX_NOUNS.find((n) => n.lemma === q!.nounLemma)!
      const nounSurfaces = new Set<string>()
      for (const caseId of [
        'nominative',
        'genitive',
        'dative',
        'accusative',
        'instrumental',
        'prepositional',
      ] as const) {
        for (const num of ['singular', 'plural'] as const) {
          for (const f of noun.forms[caseId]?.[num] ?? []) {
            nounSurfaces.add(normalizeRu(f))
          }
        }
      }
      for (const choice of q!.choices) {
        const last = choice.trim().split(/\s+/).at(-1)!
        expect(nounSurfaces.has(normalizeRu(last))).toBe(true)
      }
    }
  })

  it('verb questions respect aspect constraints', () => {
    for (let i = 0; i < 40; i++) {
      const q = createVerbQuestion({ ...DEFAULT_VERB_SETUP, freqPool: 'all' })
      expect(q).not.toBeNull()
      if (q!.tense === 'present') expect(q!.aspect).toBe('imperfective')
      if (q!.tense === 'simpleFuture') expect(q!.aspect).toBe('perfective')
      if (q!.tense === 'analyticFuture') {
        expect(q!.aspect).toBe('imperfective')
        expect(q!.accepted[0]).toMatch(/^буд/)
      }
    }
  })
})
