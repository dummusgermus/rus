import type { Noun } from '../types'

export const NOUNS: Noun[] = [
  // Masculine hard inanimate
  { lemma: 'стол', stem: 'стол', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Tisch' },
  { lemma: 'дом', stem: 'дом', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Haus' },
  { lemma: 'город', stem: 'город', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Stadt' },
  { lemma: 'язык', stem: 'язык', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Sprache' },
  { lemma: 'вопрос', stem: 'вопрос', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Frage' },
  { lemma: 'парк', stem: 'парк', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Park' },
  { lemma: 'магазин', stem: 'магазин', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Geschäft' },
  { lemma: 'фильм', stem: 'фильм', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_hard', meaningDe: 'Film' },

  // Masculine hard animate
  { lemma: 'студент', stem: 'студент', gender: 'masculine', animacy: 'animate', paradigm: 'm_hard', meaningDe: 'Student' },
  { lemma: 'брат', stem: 'брат', gender: 'masculine', animacy: 'animate', paradigm: 'm_hard', meaningDe: 'Bruder' },
  { lemma: 'врач', stem: 'врач', gender: 'masculine', animacy: 'animate', paradigm: 'm_hard', meaningDe: 'Arzt' },
  { lemma: 'кот', stem: 'кот', gender: 'masculine', animacy: 'animate', paradigm: 'm_hard', meaningDe: 'Kater' },
  { lemma: 'мальчик', stem: 'мальчик', gender: 'masculine', animacy: 'animate', paradigm: 'm_hard', meaningDe: 'Junge' },

  // Masculine soft
  { lemma: 'учитель', stem: 'учител', gender: 'masculine', animacy: 'animate', paradigm: 'm_soft', meaningDe: 'Lehrer' },
  { lemma: 'словарь', stem: 'словар', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_soft', meaningDe: 'Wörterbuch' },
  { lemma: 'писатель', stem: 'писател', gender: 'masculine', animacy: 'animate', paradigm: 'm_soft', meaningDe: 'Schriftsteller' },
  { lemma: 'зритель', stem: 'зрител', gender: 'masculine', animacy: 'animate', paradigm: 'm_soft', meaningDe: 'Zuschauer' },

  // Masculine -й
  { lemma: 'музей', stem: 'музе', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_ij', meaningDe: 'Museum' },
  { lemma: 'герой', stem: 'геро', gender: 'masculine', animacy: 'animate', paradigm: 'm_ij', meaningDe: 'Held' },
  { lemma: 'чай', stem: 'ча', gender: 'masculine', animacy: 'inanimate', paradigm: 'm_ij', meaningDe: 'Tee' },

  // Feminine -а
  { lemma: 'книга', stem: 'книг', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Buch' },
  { lemma: 'школа', stem: 'школ', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Schule' },
  { lemma: 'машина', stem: 'машин', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Auto' },
  { lemma: 'работа', stem: 'работ', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Arbeit' },
  { lemma: 'сестра', stem: 'сестр', gender: 'feminine', animacy: 'animate', paradigm: 'f_a', meaningDe: 'Schwester' },
  { lemma: 'мама', stem: 'мам', gender: 'feminine', animacy: 'animate', paradigm: 'f_a', meaningDe: 'Mama' },
  { lemma: 'девушка', stem: 'девушк', gender: 'feminine', animacy: 'animate', paradigm: 'f_a', meaningDe: 'Mädchen' },
  { lemma: 'вода', stem: 'вод', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Wasser' },
  { lemma: 'комната', stem: 'комнат', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_a', meaningDe: 'Zimmer' },

  // Feminine -я
  { lemma: 'неделя', stem: 'недел', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_ya', meaningDe: 'Woche' },
  { lemma: 'земля', stem: 'земл', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_ya', meaningDe: 'Erde / Land' },
  { lemma: 'фамилия', stem: 'фамил', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_ya', meaningDe: 'Nachname' },
  { lemma: 'тётя', stem: 'тёт', gender: 'feminine', animacy: 'animate', paradigm: 'f_ya', meaningDe: 'Tante' },

  // Feminine soft -ь
  { lemma: 'дверь', stem: 'двер', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_soft', meaningDe: 'Tür' },
  { lemma: 'ночь', stem: 'ноч', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_soft', meaningDe: 'Nacht' },
  { lemma: 'тетрадь', stem: 'тетрад', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_soft', meaningDe: 'Heft' },
  { lemma: 'площадь', stem: 'площад', gender: 'feminine', animacy: 'inanimate', paradigm: 'f_soft', meaningDe: 'Platz' },

  // Neuter -о
  { lemma: 'окно', stem: 'окн', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_o', meaningDe: 'Fenster' },
  { lemma: 'слово', stem: 'слов', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_o', meaningDe: 'Wort' },
  { lemma: 'письмо', stem: 'письм', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_o', meaningDe: 'Brief' },
  { lemma: 'место', stem: 'мест', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_o', meaningDe: 'Ort / Platz' },
  { lemma: 'молоко', stem: 'молок', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_o', meaningDe: 'Milch' },

  // Neuter -е
  { lemma: 'море', stem: 'мор', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_e', meaningDe: 'Meer' },
  { lemma: 'поле', stem: 'пол', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_e', meaningDe: 'Feld' },
  { lemma: 'здание', stem: 'здани', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_ie', meaningDe: 'Gebäude' },
  { lemma: 'задание', stem: 'задани', gender: 'neuter', animacy: 'inanimate', paradigm: 'n_ie', meaningDe: 'Aufgabe' },
]
