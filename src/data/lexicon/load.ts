import type { FreqPool, LexAdjective, LexNoun, LexVerb } from './types'
import adjectivesJson from './adjectives.json'
import nounsJson from './nouns.json'
import verbsJson from './verbs.json'

export const LEX_NOUNS = nounsJson as LexNoun[]
export const LEX_ADJECTIVES = adjectivesJson as LexAdjective[]
export const LEX_VERBS = verbsJson as LexVerb[]

export function freqLimit(pool: FreqPool): number | null {
  switch (pool) {
    case 'top1000':
      return 1000
    case 'top3000':
      return 3000
    case 'top10000':
      return 10000
    case 'all':
      return null
  }
}

export function filterByFreq<T extends { frequencyRank: number | null }>(
  items: T[],
  pool: FreqPool,
): T[] {
  const limit = freqLimit(pool)
  if (limit === null) return items
  return items.filter((x) => x.frequencyRank != null && x.frequencyRank <= limit)
}

export function lexiconCounts(pool: FreqPool) {
  return {
    nouns: filterByFreq(LEX_NOUNS, pool).length,
    adjectives: filterByFreq(LEX_ADJECTIVES, pool).length,
    verbs: filterByFreq(LEX_VERBS, pool).length,
  }
}
