import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  clearProgress,
  getAttemptCount,
  getWeakSkills,
  logAttempt,
  routeForSkill,
} from './progress'

function installMemoryStorage() {
  const map = new Map<string, string>()
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
    clear: () => map.clear(),
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
  })
}

beforeEach(() => {
  installMemoryStorage()
})

afterEach(() => {
  clearProgress()
})

describe('progress store', () => {
  it('starts empty and records attempts', () => {
    expect(getAttemptCount()).toBe(0)
    logAttempt({ exerciseId: 'aspect', skillTags: ['verb.aspect.habitual'], correct: false })
    logAttempt({ exerciseId: 'aspect', skillTags: ['verb.aspect.habitual'], correct: false })
    logAttempt({ exerciseId: 'aspect', skillTags: ['verb.aspect.habitual'], correct: true })
    logAttempt({ exerciseId: 'aspect', skillTags: ['verb.aspect.habitual'], correct: false })
    logAttempt({ exerciseId: 'aspect', skillTags: ['verb.aspect.habitual'], correct: false })
    expect(getAttemptCount()).toBe(5)
    const weak = getWeakSkills(5)
    expect(weak[0]?.tag).toBe('verb.aspect.habitual')
  })

  it('routes skills to drills', () => {
    expect(routeForSkill('verb.aspect.completed_result')).toBe('/verbs/aspect')
    expect(routeForSkill('verb.motion.unidirectional.foot')).toBe('/verbs/motion')
    expect(routeForSkill('government.dative')).toBe('/government')
  })
})
