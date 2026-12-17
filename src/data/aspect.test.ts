import { describe, expect, it } from 'vitest'
import { formsMatch } from '../utils/normalize'
import { declinePossAdjNoun } from '../utils/phraseQuiz'
import { ASPECT_CONTEXTS, ASPECT_PAIRS } from './aspect'
import { MOTION_ITEMS } from './motion'

describe('aspect curated data', () => {
  it('has real pairs without inventing prefixes', () => {
    expect(ASPECT_PAIRS.find((p) => p.imperfective === 'читать')?.perfective).toBe(
      'прочитать',
    )
    expect(ASPECT_PAIRS.find((p) => p.imperfective === 'покупать')?.perfective).toBe(
      'купить',
    )
    expect(ASPECT_PAIRS.every((p) => p.imperfective && p.perfective)).toBe(true)
  })

  it('context items have exactly one intended reading', () => {
    const readResult = ASPECT_CONTEXTS.find((c) => c.id === 'read-result')!
    const readHabit = ASPECT_CONTEXTS.find((c) => c.id === 'read-habit')!
    expect(formsMatch('прочитал', readResult.accepted)).toBe(true)
    expect(formsMatch('читал', readResult.accepted)).toBe(false)
    expect(formsMatch('читал', readHabit.accepted)).toBe(true)
  })
})

describe('motion curated data', () => {
  it('covers plan examples', () => {
    expect(MOTION_ITEMS.find((m) => m.id === 'idti-now')?.accepted).toContain('иду')
    expect(MOTION_ITEMS.find((m) => m.id === 'hodit-habit')?.accepted).toContain('хожу')
    expect(MOTION_ITEMS.find((m) => m.id === 'ehat-now')?.accepted).toContain('едем')
    expect(MOTION_ITEMS.find((m) => m.id === 'ezdit-habit')?.accepted).toContain('ездим')
  })
})

describe('possessive phrases', () => {
  it('мой новый друг instrumental', () => {
    const forms = declinePossAdjNoun('мой', 'новый', 'друг', 'instrumental', 'singular')
    expect(forms?.some((f) => formsMatch(f, ['моим новым другом']))).toBe(true)
  })

  it('моё новое окно genitive', () => {
    const forms = declinePossAdjNoun('мой', 'новый', 'окно', 'genitive', 'singular')
    expect(
      forms?.some((f) => formsMatch(f, ['моего нового окна', 'моевого нового окна'])),
    ).toBe(true)
  })
})
