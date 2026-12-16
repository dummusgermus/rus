import type { Adjective } from '../types'

/** Regular hard (-ый) and soft (-ий) adjectives only — no spelling-rule edge cases. */
export const ADJECTIVES: Adjective[] = [
  { lemma: 'новый', stem: 'нов', paradigm: 'hard', meaningDe: 'neu' },
  { lemma: 'интересный', stem: 'интересн', paradigm: 'hard', meaningDe: 'interessant' },
  { lemma: 'красивый', stem: 'красив', paradigm: 'hard', meaningDe: 'schön' },
  { lemma: 'старый', stem: 'стар', paradigm: 'hard', meaningDe: 'alt' },
  { lemma: 'важный', stem: 'важн', paradigm: 'hard', meaningDe: 'wichtig' },
  { lemma: 'свободный', stem: 'свободн', paradigm: 'hard', meaningDe: 'frei' },
  { lemma: 'удобный', stem: 'удобн', paradigm: 'hard', meaningDe: 'bequem' },
  { lemma: 'белый', stem: 'бел', paradigm: 'hard', meaningDe: 'weiß' },
  { lemma: 'чёрный', stem: 'чёрн', paradigm: 'hard', meaningDe: 'schwarz' },
  { lemma: 'тёплый', stem: 'тёпл', paradigm: 'hard', meaningDe: 'warm' },
  { lemma: 'холодный', stem: 'холодн', paradigm: 'hard', meaningDe: 'kalt' },
  { lemma: 'трудный', stem: 'трудн', paradigm: 'hard', meaningDe: 'schwierig' },

  { lemma: 'синий', stem: 'син', paradigm: 'soft', meaningDe: 'blau' },
  { lemma: 'летний', stem: 'летн', paradigm: 'soft', meaningDe: 'sommerlich' },
  { lemma: 'зимний', stem: 'зимн', paradigm: 'soft', meaningDe: 'winterlich' },
  { lemma: 'домашний', stem: 'домашн', paradigm: 'soft', meaningDe: 'häuslich' },
  { lemma: 'ранний', stem: 'ранн', paradigm: 'soft', meaningDe: 'früh' },
  { lemma: 'последний', stem: 'последн', paradigm: 'soft', meaningDe: 'letzt' },
]
