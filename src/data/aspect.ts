/** Hand-checked aspect pairs and context items. Partners are real lemmas, not prefix heuristics. */

export interface AspectPair {
  id: string
  imperfective: string
  perfective: string
  meaningDe: string
  note?: string
}

export interface AspectContext {
  id: string
  prompt: string
  meaningDe: string
  choices: [string, string]
  /** One or more accepted forms (normalized later) */
  accepted: string[]
  explanation: string
  reading: 'habitual' | 'process' | 'completed_result' | 'single_event'
  skillTag: string
}

export const ASPECT_PAIRS: AspectPair[] = [
  { id: 'chitat', imperfective: 'читать', perfective: 'прочитать', meaningDe: 'lesen' },
  { id: 'delat', imperfective: 'делать', perfective: 'сделать', meaningDe: 'machen / tun' },
  { id: 'pisat', imperfective: 'писать', perfective: 'написать', meaningDe: 'schreiben' },
  { id: 'govorit', imperfective: 'говорить', perfective: 'сказать', meaningDe: 'sprechen / sagen' },
  { id: 'pokupat', imperfective: 'покупать', perfective: 'купить', meaningDe: 'kaufen' },
  { id: 'brat', imperfective: 'брать', perfective: 'взять', meaningDe: 'nehmen' },
  { id: 'davat', imperfective: 'давать', perfective: 'дать', meaningDe: 'geben' },
  { id: 'otkryvat', imperfective: 'открывать', perfective: 'открыть', meaningDe: 'öffnen' },
  { id: 'zakryvat', imperfective: 'закрывать', perfective: 'закрыть', meaningDe: 'schließen' },
  { id: 'nachinat', imperfective: 'начинать', perfective: 'начать', meaningDe: 'beginnen' },
  { id: 'konchat', imperfective: 'кончать', perfective: 'кончить', meaningDe: 'beenden' },
  { id: 'reshat', imperfective: 'решать', perfective: 'решить', meaningDe: 'lösen / entscheiden' },
  { id: 'ponimat', imperfective: 'понимать', perfective: 'понять', meaningDe: 'verstehen' },
  { id: 'pomnit', imperfective: 'помнить', perfective: 'вспомнить', meaningDe: 'sich erinnern', note: 'Partner oft вспомнить' },
  { id: 'videt', imperfective: 'видеть', perfective: 'увидеть', meaningDe: 'sehen' },
  { id: 'slyshat', imperfective: 'слышать', perfective: 'услышать', meaningDe: 'hören' },
]

export const ASPECT_CONTEXTS: AspectContext[] = [
  {
    id: 'read-result',
    prompt: 'Вчера я наконец ___ эту книгу до конца.',
    meaningDe: 'Gestern habe ich dieses Buch endlich zu Ende gelesen.',
    choices: ['читал', 'прочитал'],
    accepted: ['прочитал'],
    explanation: 'Ergebnis / Abschluss steht im Vordergrund → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
  {
    id: 'read-habit',
    prompt: 'Каждый вечер я ___ книги.',
    meaningDe: 'Jeden Abend las ich Bücher. / lese ich Bücher.',
    choices: ['читал', 'прочитал'],
    accepted: ['читал'],
    explanation: 'Gewohnheit / wiederholte Handlung → unvollendet.',
    reading: 'habitual',
    skillTag: 'verb.aspect.habitual',
  },
  {
    id: 'write-result',
    prompt: 'Он уже ___ письмо и отправил его.',
    meaningDe: 'Er hat den Brief schon geschrieben und abgeschickt.',
    choices: ['писал', 'написал'],
    accepted: ['написал'],
    explanation: 'Abgeschlossene Handlung vor dem Absenden → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
  {
    id: 'write-process',
    prompt: 'Вчера весь вечер он ___ письмо.',
    meaningDe: 'Gestern Abend schrieb er den ganzen Abend einen Brief.',
    choices: ['писал', 'написал'],
    accepted: ['писал'],
    explanation: 'Verlauf / Dauer im Vordergrund → unvollendet.',
    reading: 'process',
    skillTag: 'verb.aspect.process',
  },
  {
    id: 'buy-result',
    prompt: 'Я ___ хлеб и уже дома.',
    meaningDe: 'Ich habe Brot gekauft und bin schon zu Hause.',
    choices: ['покупал', 'купил'],
    accepted: ['купил'],
    explanation: 'Ergebnis (Kauf erledigt) → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
  {
    id: 'buy-habit',
    prompt: 'Обычно я ___ хлеб в этом магазине.',
    meaningDe: 'Normalerweise kaufe ich Brot in diesem Laden.',
    choices: ['покупаю', 'куплю'],
    accepted: ['покупаю'],
    explanation: 'Gewohnheit in der Gegenwart → unvollendet.',
    reading: 'habitual',
    skillTag: 'verb.aspect.habitual',
  },
  {
    id: 'say-result',
    prompt: 'Она тихо ___ правду и ушла.',
    meaningDe: 'Sie sagte leise die Wahrheit und ging weg.',
    choices: ['говорила', 'сказала'],
    accepted: ['сказала'],
    explanation: 'Einzelne abgeschlossene Äußerung → vollendet (сказать).',
    reading: 'single_event',
    skillTag: 'verb.aspect.single_event',
  },
  {
    id: 'speak-process',
    prompt: 'Они долго ___ о работе.',
    meaningDe: 'Sie sprachen lange über die Arbeit.',
    choices: ['говорили', 'сказали'],
    accepted: ['говорили'],
    explanation: 'Gespräch als Prozess / Dauer → unvollendet.',
    reading: 'process',
    skillTag: 'verb.aspect.process',
  },
  {
    id: 'do-result',
    prompt: 'Я уже ___ домашнее задание.',
    meaningDe: 'Ich habe die Hausaufgaben schon gemacht.',
    choices: ['делал', 'сделал'],
    accepted: ['сделал'],
    explanation: 'Erledigtes Ergebnis → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
  {
    id: 'do-habit',
    prompt: 'По вечерам я обычно ___ уроки.',
    meaningDe: 'Abends mache ich gewöhnlich Hausaufgaben.',
    choices: ['делаю', 'сделаю'],
    accepted: ['делаю'],
    explanation: 'Wiederholte / gewöhnliche Handlung → unvollendet.',
    reading: 'habitual',
    skillTag: 'verb.aspect.habitual',
  },
  {
    id: 'open-result',
    prompt: 'Он ___ окно, и в комнату вошёл свежий воздух.',
    meaningDe: 'Er öffnete das Fenster, und frische Luft kam herein.',
    choices: ['открывал', 'открыл'],
    accepted: ['открыл'],
    explanation: 'Einmaliges Ergebnis mit Folge → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
  {
    id: 'understand-result',
    prompt: 'Только сейчас я наконец ___ эту тему.',
    meaningDe: 'Erst jetzt habe ich dieses Thema endlich verstanden.',
    choices: ['понимал', 'понял'],
    accepted: ['понял'],
    explanation: 'Erreichtes Verstehen → vollendet.',
    reading: 'completed_result',
    skillTag: 'verb.aspect.completed_result',
  },
]
