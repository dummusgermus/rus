const STORAGE_KEY = 'rus-grammar-progress-v1'
const MAX_ATTEMPTS = 800

export interface Attempt {
  exerciseId: string
  skillTags: string[]
  correct: boolean
  usedHint?: boolean
  at: number
}

export interface WeakSkill {
  tag: string
  attempts: number
  wrong: number
  /** Smoothed error rate (wrong+1)/(attempts+2) */
  rate: number
}

interface ProgressStore {
  attempts: Attempt[]
}

function load(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { attempts: [] }
    const parsed = JSON.parse(raw) as ProgressStore
    if (!Array.isArray(parsed.attempts)) return { attempts: [] }
    return { attempts: parsed.attempts.slice(-MAX_ATTEMPTS) }
  } catch {
    return { attempts: [] }
  }
}

function save(store: ProgressStore) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ attempts: store.attempts.slice(-MAX_ATTEMPTS) }),
    )
  } catch {
    // quota / private mode — ignore
  }
}

export function logAttempt(input: {
  exerciseId: string
  skillTags: string[]
  correct: boolean
  usedHint?: boolean
}) {
  const tags = [...new Set(input.skillTags.filter(Boolean))]
  if (!tags.length) return
  const store = load()
  store.attempts.push({
    exerciseId: input.exerciseId,
    skillTags: tags,
    correct: input.correct,
    usedHint: input.usedHint,
    at: Date.now(),
  })
  save(store)
}

export function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function getAttemptCount(): number {
  return load().attempts.length
}

/** Aggregate by skill tag. An attempt with multiple tags counts once per tag. */
export function getWeakSkills(minAttempts = 5): WeakSkill[] {
  const store = load()
  const map = new Map<string, { attempts: number; wrong: number; recentWrong: number }>()

  store.attempts.forEach((a, idx) => {
    const recency = idx / Math.max(1, store.attempts.length - 1) // 0..1
    for (const tag of a.skillTags) {
      const cur = map.get(tag) ?? { attempts: 0, wrong: 0, recentWrong: 0 }
      cur.attempts += 1
      if (!a.correct) {
        cur.wrong += 1
        cur.recentWrong += 0.5 + recency
      }
      map.set(tag, cur)
    }
  })

  const out: WeakSkill[] = []
  for (const [tag, v] of map) {
    if (v.attempts < minAttempts) continue
    const rate = (v.wrong + 1 + v.recentWrong * 0.15) / (v.attempts + 2)
    out.push({ tag, attempts: v.attempts, wrong: v.wrong, rate })
  }
  return out.sort((a, b) => b.rate - a.rate)
}

export function skillLabelDe(tag: string): string {
  const map: Record<string, string> = {
    'noun.gen.pl': 'Genitiv Plural (Nomen)',
    'noun.acc.sg.animate': 'Akkusativ belebt (Nomen)',
    'adjective.acc': 'Akkusativ (Adjektive)',
    'verb.present': 'Präsens',
    'verb.past': 'Vergangenheit',
    'verb.future': 'Futur',
    'verb.aspect.completed_result': 'Aspekt: Ergebnis',
    'verb.aspect.habitual': 'Aspekt: Gewohnheit',
    'verb.aspect.process': 'Aspekt: Verlauf',
    'verb.aspect.single_event': 'Aspekt: Einzelhandlung',
    'verb.aspect.pair': 'Aspektpaare',
    'verb.motion.unidirectional.foot': 'Bewegung: идти',
    'verb.motion.multidirectional.foot': 'Bewegung: ходить',
    'verb.motion.unidirectional.vehicle': 'Bewegung: ехать',
    'verb.motion.multidirectional.vehicle': 'Bewegung: ездить',
    'verb.motion.carry.uni': 'Bewegung: нести',
    'verb.motion.carry.multi': 'Bewegung: носить',
    'verb.motion.lead.uni': 'Bewegung: вести',
    'verb.motion.lead.multi': 'Bewegung: водить',
    'verb.motion.prefixed.arrive': 'Bewegung: прийти/приехать',
    'phrase.adj_noun': 'Wortgruppe Adj+Nomen',
    'phrase.poss_adj_noun': 'Wortgruppe Possessiv+Adj+Nomen',
    'government.case': 'Verb-Rektion',
    'pronoun.form': 'Pronomen',
  }
  if (map[tag]) return map[tag]
  if (tag.startsWith('government.')) return `Rektion (${tag.slice(11)})`
  if (tag.startsWith('noun.')) return `Nomen · ${tag.slice(5)}`
  if (tag.startsWith('adjective.')) return `Adjektiv · ${tag.slice(10)}`
  if (tag.startsWith('verb.')) return `Verb · ${tag.slice(5)}`
  return tag
}

/** Map weak tags to a suggested route. */
export function routeForSkill(tag: string): string {
  if (tag.startsWith('verb.aspect')) return '/verbs/aspect'
  if (tag.startsWith('verb.motion')) return '/verbs/motion'
  if (tag.startsWith('verb.')) return '/verbs'
  if (tag.startsWith('phrase.poss')) return '/phrases'
  if (tag.startsWith('phrase.')) return '/phrases'
  if (tag.startsWith('government.')) return '/government'
  if (tag.startsWith('pronoun.')) return '/pronouns'
  if (tag.startsWith('adjective.')) return '/adjectives'
  if (tag.startsWith('preposition.')) return '/prepositions'
  if (tag.startsWith('noun.')) return '/nouns'
  return '/'
}

export function summarizeSession(tagsWrong: string[]): string[] {
  const counts = new Map<string, number>()
  for (const t of tagsWrong) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag]) => skillLabelDe(tag))
}
