import type { CaseId } from '../types'

export interface GovernmentItem {
  id: string
  /** Verb lemma shown in prompt */
  verb: string
  meaningDe: string
  /** Question word / frame, e.g. кому? */
  frame: string
  /** Optional short Russian stub with blank */
  prompt: string
  correctCase: CaseId
  /** Filled example using dictionary-backed noun where possible */
  filled: string
  explanation: string
  hint?: string
  /** Optional required preposition (shown in prompt) */
  preposition?: string
}

/**
 * Hand-checked verb government patterns.
 * Examples use common lexicon lemmas; answers are case identity, not free forms.
 */
export const GOVERNMENT: GovernmentItem[] = [
  {
    id: 'pomogat',
    verb: 'помогать',
    meaningDe: 'helfen',
    frame: 'кому?',
    prompt: 'Я помогаю ___.',
    correctCase: 'dative',
    filled: 'Я помогаю другу.',
    explanation: 'помогать + Dativ (кому?)',
    hint: 'wem helfen?',
  },
  {
    id: 'zvonit',
    verb: 'звонить',
    meaningDe: 'anrufen',
    frame: 'кому?',
    prompt: 'Он звонит ___.',
    correctCase: 'dative',
    filled: 'Он звонит матери.',
    explanation: 'звонить + Dativ',
    hint: 'wem anrufen?',
  },
  {
    id: 'interesovatsya',
    verb: 'интересоваться',
    meaningDe: 'sich interessieren',
    frame: 'чем?',
    prompt: 'Она интересуется ___.',
    correctCase: 'instrumental',
    filled: 'Она интересуется музыкой.',
    explanation: 'интересоваться + Instrumental',
    hint: 'womit sich beschäftigen?',
  },
  {
    id: 'zanimatsya',
    verb: 'заниматься',
    meaningDe: 'sich beschäftigen / üben',
    frame: 'чем?',
    prompt: 'Мы занимаемся ___.',
    correctCase: 'instrumental',
    filled: 'Мы занимаемся спортом.',
    explanation: 'заниматься + Instrumental',
    hint: 'womit beschäftigen?',
  },
  {
    id: 'boyatsya',
    verb: 'бояться',
    meaningDe: 'sich fürchten',
    frame: 'кого?/чего?',
    prompt: 'Ребёнок боится ___.',
    correctCase: 'genitive',
    filled: 'Ребёнок боится собаки.',
    explanation: 'бояться + Genitiv',
    hint: 'wovor Angst haben?',
  },
  {
    id: 'izbegat',
    verb: 'избегать',
    meaningDe: 'vermeiden',
    frame: 'кого?/чего?',
    prompt: 'Он избегает ___.',
    correctCase: 'genitive',
    filled: 'Он избегает проблем.',
    explanation: 'избегать + Genitiv',
    hint: 'wovon fernbleiben?',
  },
  {
    id: 'dumat-o',
    verb: 'думать',
    meaningDe: 'denken',
    frame: 'о ком?/о чём?',
    prompt: 'Я думаю о ___.',
    correctCase: 'prepositional',
    filled: 'Я думаю о друге.',
    explanation: 'думать о + Präpositiv',
    hint: 'über wen/was nachdenken?',
    preposition: 'о',
  },
  {
    id: 'govorit-o',
    verb: 'говорить',
    meaningDe: 'sprechen',
    frame: 'о ком?/о чём?',
    prompt: 'Мы говорим о ___.',
    correctCase: 'prepositional',
    filled: 'Мы говорим о книге.',
    explanation: 'говорить о + Präpositiv',
    hint: 'über wen/was sprechen?',
    preposition: 'о',
  },
  {
    id: 'zaviset-ot',
    verb: 'зависеть',
    meaningDe: 'abhängen',
    frame: 'от кого?/от чего?',
    prompt: 'Это зависит от ___.',
    correctCase: 'genitive',
    filled: 'Это зависит от погоды.',
    explanation: 'зависеть от + Genitiv',
    hint: 'wovon abhängen?',
    preposition: 'от',
  },
  {
    id: 'smotret-na',
    verb: 'смотреть',
    meaningDe: 'schauen',
    frame: 'на кого?/на что?',
    prompt: 'Она смотрит на ___.',
    correctCase: 'accusative',
    filled: 'Она смотрит на стол.',
    explanation: 'смотреть на + Akkusativ',
    hint: 'wonach schauen?',
    preposition: 'на',
  },
  {
    id: 'zhat',
    verb: 'ждать',
    meaningDe: 'warten',
    frame: 'кого?/чего?',
    prompt: 'Мы ждём ___.',
    correctCase: 'genitive',
    filled: 'Мы ждём автобуса.',
    explanation: 'ждать + Genitiv (häufig bei Sachen/Ereignissen)',
    hint: 'auf wen/was warten?',
  },
  {
    id: 'polzovatsya',
    verb: 'пользоваться',
    meaningDe: 'benutzen',
    frame: 'чем?',
    prompt: 'Он пользуется ___.',
    correctCase: 'instrumental',
    filled: 'Он пользуется словарём.',
    explanation: 'пользоваться + Instrumental',
    hint: 'womit nutzen?',
  },
  {
    id: 'uchastvovat-v',
    verb: 'участвовать',
    meaningDe: 'teilnehmen',
    frame: 'в чём?',
    prompt: 'Они участвуют в ___.',
    correctCase: 'prepositional',
    filled: 'Они участвуют в игре.',
    explanation: 'участвовать в + Präpositiv',
    hint: 'woran teilnehmen?',
    preposition: 'в',
  },
  {
    id: 'veryat',
    verb: 'верить',
    meaningDe: 'glauben',
    frame: 'кому?/чему?',
    prompt: 'Я верю ___.',
    correctCase: 'dative',
    filled: 'Я верю другу.',
    explanation: 'верить + Dativ',
    hint: 'wem glauben?',
  },
  {
    id: 'gorditsya',
    verb: 'гордиться',
    meaningDe: 'stolz sein',
    frame: 'кем?/чем?',
    prompt: 'Мать гордится ___.',
    correctCase: 'instrumental',
    filled: 'Мать гордится сыном.',
    explanation: 'гордиться + Instrumental',
    hint: 'worauf stolz?',
  },
  {
    id: 'otvechat',
    verb: 'отвечать',
    meaningDe: 'antworten',
    frame: 'кому?',
    prompt: 'Учитель отвечает ___.',
    correctCase: 'dative',
    filled: 'Учитель отвечает ученику.',
    explanation: 'отвечать + Dativ (кому?)',
    hint: 'wem antworten?',
  },
]
