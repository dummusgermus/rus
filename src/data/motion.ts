/** Hand-checked motion-verb contexts (unidirectional vs multidirectional / manner). */

export interface MotionItem {
  id: string
  prompt: string
  meaningDe: string
  choices: string[]
  accepted: string[]
  explanation: string
  pair: string
  skillTag: string
  hint?: string
}

export const MOTION_ITEMS: MotionItem[] = [
  {
    id: 'idti-now',
    prompt: 'Сейчас я ___ в магазин пешком.',
    meaningDe: 'Gerade gehe ich zu Fuß in den Laden.',
    choices: ['иду', 'хожу', 'еду', 'езжу'],
    accepted: ['иду'],
    explanation: 'Aktuelle Bewegung zu Fuß in eine Richtung → идти (иду).',
    pair: 'идти / ходить',
    skillTag: 'verb.motion.unidirectional.foot',
    hint: 'jetzt · zu Fuß · eine Richtung',
  },
  {
    id: 'hodit-habit',
    prompt: 'Каждый день я ___ в университет пешком.',
    meaningDe: 'Jeden Tag gehe ich zu Fuß zur Uni.',
    choices: ['иду', 'хожу', 'еду', 'езжу'],
    accepted: ['хожу'],
    explanation: 'Gewohnheit / Hin und zurück zu Fuß → ходить.',
    pair: 'идти / ходить',
    skillTag: 'verb.motion.multidirectional.foot',
    hint: 'Gewohnheit · zu Fuß',
  },
  {
    id: 'ehat-now',
    prompt: 'Сейчас мы ___ в Москву на поезде.',
    meaningDe: 'Gerade fahren wir mit dem Zug nach Moskau.',
    choices: ['идём', 'ходим', 'едем', 'ездим'],
    accepted: ['едем'],
    explanation: 'Aktuelle Fahrt mit Fahrzeug in eine Richtung → ехать.',
    pair: 'ехать / ездить',
    skillTag: 'verb.motion.unidirectional.vehicle',
    hint: 'jetzt · Fahrzeug · eine Richtung',
  },
  {
    id: 'ezdit-habit',
    prompt: 'Каждое лето мы ___ в Москву на поезде.',
    meaningDe: 'Jeden Sommer fahren wir mit dem Zug nach Moskau.',
    choices: ['идём', 'ходим', 'едем', 'ездим'],
    accepted: ['ездим'],
    explanation: 'Wiederholte Fahrten → ездить.',
    pair: 'ехать / ездить',
    skillTag: 'verb.motion.multidirectional.vehicle',
    hint: 'jedes Jahr · Fahrzeug',
  },
  {
    id: 'idti-now-pl',
    prompt: 'Смотри, они ___ в школу.',
    meaningDe: 'Schau, sie gehen gerade zur Schule.',
    choices: ['идут', 'ходят', 'едут', 'ездят'],
    accepted: ['идут'],
    explanation: 'Sichtbare aktuelle Bewegung → идти.',
    pair: 'идти / ходить',
    skillTag: 'verb.motion.unidirectional.foot',
  },
  {
    id: 'hodit-around',
    prompt: 'Вчера мы долго ___ по парку.',
    meaningDe: 'Gestern sind wir lange im Park herumgelaufen.',
    choices: ['шли', 'ходили', 'ехали', 'ездили'],
    accepted: ['ходили'],
    explanation: 'Herumbewegung ohne ein Ziel → ходить.',
    pair: 'идти / ходить',
    skillTag: 'verb.motion.multidirectional.foot',
    hint: 'ohne festes Ziel · zu Fuß',
  },
  {
    id: 'nesti-now',
    prompt: 'Сейчас он ___ тяжёлую сумку домой.',
    meaningDe: 'Gerade trägt er eine schwere Tasche nach Hause.',
    choices: ['несёт', 'носит', 'ведёт', 'водит'],
    accepted: ['несёт', 'несет'],
    explanation: 'Aktuelles Tragen in eine Richtung → нести.',
    pair: 'нести / носить',
    skillTag: 'verb.motion.carry.uni',
  },
  {
    id: 'nosit-habit',
    prompt: 'Она всегда ___ с собой воду.',
    meaningDe: 'Sie hat immer Wasser dabei / trägt immer Wasser bei sich.',
    choices: ['несёт', 'носит', 'ведёт', 'водит'],
    accepted: ['носит'],
    explanation: 'Gewohnheit / allgemein bei sich haben → носить.',
    pair: 'нести / носить',
    skillTag: 'verb.motion.carry.multi',
  },
  {
    id: 'vesti-now',
    prompt: 'Папа сейчас ___ ребёнка в сад.',
    meaningDe: 'Papa bringt das Kind gerade in den Kindergarten.',
    choices: ['ведёт', 'водит', 'несёт', 'носит'],
    accepted: ['ведёт', 'ведет'],
    explanation: 'Aktuelles Führen/Bringen einer Person → вести.',
    pair: 'вести / водить',
    skillTag: 'verb.motion.lead.uni',
  },
  {
    id: 'vodit-habit',
    prompt: 'Она каждый день ___ сына в школу.',
    meaningDe: 'Sie bringt ihren Sohn jeden Tag zur Schule.',
    choices: ['ведёт', 'водит', 'несёт', 'носит'],
    accepted: ['водит'],
    explanation: 'Wiederholtes Bringen → водить.',
    pair: 'вести / водить',
    skillTag: 'verb.motion.lead.multi',
  },
  {
    id: 'prijti',
    prompt: 'Он уже ___ домой.',
    meaningDe: 'Er ist schon nach Hause gekommen.',
    choices: ['пришёл', 'приходил', 'приехал', 'приезжал'],
    accepted: ['пришёл', 'пришел'],
    explanation: 'Ankommen zu Fuß, Ergebnis → прийти.',
    pair: 'приходить / прийти',
    skillTag: 'verb.motion.prefixed.arrive',
  },
  {
    id: 'priehat',
    prompt: 'Вчера они ___ в город на машине.',
    meaningDe: 'Gestern sind sie mit dem Auto in die Stadt gekommen.',
    choices: ['пришли', 'приходили', 'приехали', 'приезжали'],
    accepted: ['приехали'],
    explanation: 'Ankommen mit Fahrzeug → приехать.',
    pair: 'приезжать / приехать',
    skillTag: 'verb.motion.prefixed.arrive',
  },
]
