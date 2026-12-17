import type { CaseId } from '../types'

export type PronounCategory =
  | 'personal'
  | 'possessive'
  | 'demonstrative'
  | 'reflexive'
  | 'interrogative'

export interface PronounForm {
  id: string
  category: PronounCategory
  lemma: string
  meaningDe: string
  /** Extra prompt context, e.g. agreement */
  context?: string
  caseId: CaseId
  /** Forms without preposition */
  forms: string[]
  /** Optional prepositional n-forms: prep -> forms */
  afterPrep?: Record<string, string[]>
  notes?: string
}

/** Hand-checked pronoun forms for drills. */
export const PRONOUN_FORMS: PronounForm[] = [
  // Personal
  { id: 'ja-gen', category: 'personal', lemma: 'я', meaningDe: 'ich', caseId: 'genitive', forms: ['меня'] },
  { id: 'ja-dat', category: 'personal', lemma: 'я', meaningDe: 'ich', caseId: 'dative', forms: ['мне'] },
  { id: 'ja-acc', category: 'personal', lemma: 'я', meaningDe: 'ich', caseId: 'accusative', forms: ['меня'] },
  { id: 'ja-ins', category: 'personal', lemma: 'я', meaningDe: 'ich', caseId: 'instrumental', forms: ['мной', 'мною'] },
  { id: 'ja-prep', category: 'personal', lemma: 'я', meaningDe: 'ich', caseId: 'prepositional', forms: ['мне'], afterPrep: { о: ['мне'] } },

  { id: 'ty-gen', category: 'personal', lemma: 'ты', meaningDe: 'du', caseId: 'genitive', forms: ['тебя'] },
  { id: 'ty-dat', category: 'personal', lemma: 'ты', meaningDe: 'du', caseId: 'dative', forms: ['тебе'] },
  { id: 'ty-acc', category: 'personal', lemma: 'ты', meaningDe: 'du', caseId: 'accusative', forms: ['тебя'] },
  { id: 'ty-ins', category: 'personal', lemma: 'ты', meaningDe: 'du', caseId: 'instrumental', forms: ['тобой', 'тобою'] },
  { id: 'ty-prep', category: 'personal', lemma: 'ты', meaningDe: 'du', caseId: 'prepositional', forms: ['тебе'] },

  { id: 'on-gen', category: 'personal', lemma: 'он', meaningDe: 'er', caseId: 'genitive', forms: ['его'], afterPrep: { у: ['него'], от: ['него'], для: ['него'] } },
  { id: 'on-dat', category: 'personal', lemma: 'он', meaningDe: 'er', caseId: 'dative', forms: ['ему'], afterPrep: { к: ['нему'] } },
  { id: 'on-acc', category: 'personal', lemma: 'он', meaningDe: 'er', caseId: 'accusative', forms: ['его'] },
  { id: 'on-ins', category: 'personal', lemma: 'он', meaningDe: 'er', caseId: 'instrumental', forms: ['им'], afterPrep: { с: ['ним'] } },
  { id: 'on-prep', category: 'personal', lemma: 'он', meaningDe: 'er', caseId: 'prepositional', forms: ['нём'], afterPrep: { о: ['нём'], в: ['нём'] } },

  { id: 'ona-gen', category: 'personal', lemma: 'она', meaningDe: 'sie', caseId: 'genitive', forms: ['её', 'ее'], afterPrep: { у: ['неё', 'нее'] } },
  { id: 'ona-dat', category: 'personal', lemma: 'она', meaningDe: 'sie', caseId: 'dative', forms: ['ей'], afterPrep: { к: ['ней'] } },
  { id: 'ona-acc', category: 'personal', lemma: 'она', meaningDe: 'sie', caseId: 'accusative', forms: ['её', 'ее'] },
  { id: 'ona-ins', category: 'personal', lemma: 'она', meaningDe: 'sie', caseId: 'instrumental', forms: ['ей', 'ею'], afterPrep: { с: ['ней'] } },
  { id: 'ona-prep', category: 'personal', lemma: 'она', meaningDe: 'sie', caseId: 'prepositional', forms: ['ней'], afterPrep: { о: ['ней'] } },

  { id: 'my-gen', category: 'personal', lemma: 'мы', meaningDe: 'wir', caseId: 'genitive', forms: ['нас'] },
  { id: 'my-dat', category: 'personal', lemma: 'мы', meaningDe: 'wir', caseId: 'dative', forms: ['нам'] },
  { id: 'my-acc', category: 'personal', lemma: 'мы', meaningDe: 'wir', caseId: 'accusative', forms: ['нас'] },
  { id: 'my-ins', category: 'personal', lemma: 'мы', meaningDe: 'wir', caseId: 'instrumental', forms: ['нами'] },
  { id: 'my-prep', category: 'personal', lemma: 'мы', meaningDe: 'wir', caseId: 'prepositional', forms: ['нас'] },

  { id: 'vy-gen', category: 'personal', lemma: 'вы', meaningDe: 'ihr/Sie', caseId: 'genitive', forms: ['вас'] },
  { id: 'vy-dat', category: 'personal', lemma: 'вы', meaningDe: 'ihr/Sie', caseId: 'dative', forms: ['вам'] },
  { id: 'vy-acc', category: 'personal', lemma: 'вы', meaningDe: 'ihr/Sie', caseId: 'accusative', forms: ['вас'] },
  { id: 'vy-ins', category: 'personal', lemma: 'вы', meaningDe: 'ihr/Sie', caseId: 'instrumental', forms: ['вами'] },
  { id: 'vy-prep', category: 'personal', lemma: 'вы', meaningDe: 'ihr/Sie', caseId: 'prepositional', forms: ['вас'] },

  { id: 'oni-gen', category: 'personal', lemma: 'они', meaningDe: 'sie (Pl.)', caseId: 'genitive', forms: ['их'], afterPrep: { у: ['них'] } },
  { id: 'oni-dat', category: 'personal', lemma: 'они', meaningDe: 'sie (Pl.)', caseId: 'dative', forms: ['им'], afterPrep: { к: ['ним'] } },
  { id: 'oni-acc', category: 'personal', lemma: 'они', meaningDe: 'sie (Pl.)', caseId: 'accusative', forms: ['их'] },
  { id: 'oni-ins', category: 'personal', lemma: 'они', meaningDe: 'sie (Pl.)', caseId: 'instrumental', forms: ['ими'], afterPrep: { с: ['ними'] } },
  { id: 'oni-prep', category: 'personal', lemma: 'они', meaningDe: 'sie (Pl.)', caseId: 'prepositional', forms: ['них'], afterPrep: { о: ['них'] } },

  // Reflexive себя — no nominative
  { id: 'sebja-gen', category: 'reflexive', lemma: 'себя', meaningDe: 'sich', caseId: 'genitive', forms: ['себя'] },
  { id: 'sebja-dat', category: 'reflexive', lemma: 'себя', meaningDe: 'sich', caseId: 'dative', forms: ['себе'] },
  { id: 'sebja-acc', category: 'reflexive', lemma: 'себя', meaningDe: 'sich', caseId: 'accusative', forms: ['себя'] },
  { id: 'sebja-ins', category: 'reflexive', lemma: 'себя', meaningDe: 'sich', caseId: 'instrumental', forms: ['собой', 'собою'] },
  { id: 'sebja-prep', category: 'reflexive', lemma: 'себя', meaningDe: 'sich', caseId: 'prepositional', forms: ['себе'] },

  // Possessive мой
  { id: 'moy-m-nom', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg.', caseId: 'nominative', forms: ['мой'] },
  { id: 'moy-m-gen', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg.', caseId: 'genitive', forms: ['моего'] },
  { id: 'moy-m-dat', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg.', caseId: 'dative', forms: ['моему'] },
  { id: 'moy-m-acc-in', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg. · unbelebt', caseId: 'accusative', forms: ['мой'] },
  { id: 'moy-m-acc-an', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg. · belebt', caseId: 'accusative', forms: ['моего'] },
  { id: 'moy-m-ins', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg.', caseId: 'instrumental', forms: ['моим'] },
  { id: 'moy-m-prep', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Maskulin Sg.', caseId: 'prepositional', forms: ['моём', 'моем'] },
  { id: 'moy-f-nom', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Feminin Sg.', caseId: 'nominative', forms: ['моя'] },
  { id: 'moy-f-gen', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Feminin Sg.', caseId: 'genitive', forms: ['моей'] },
  { id: 'moy-f-acc', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Feminin Sg.', caseId: 'accusative', forms: ['мою'] },
  { id: 'moy-f-ins', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Feminin Sg.', caseId: 'instrumental', forms: ['моей', 'моею'] },
  { id: 'moy-n-nom', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Neutrum Sg.', caseId: 'nominative', forms: ['моё', 'мое'] },
  { id: 'moy-n-gen', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Neutrum Sg.', caseId: 'genitive', forms: ['моего'] },
  { id: 'moy-pl-nom', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Plural', caseId: 'nominative', forms: ['мои'] },
  { id: 'moy-pl-gen', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Plural', caseId: 'genitive', forms: ['моих'] },
  { id: 'moy-pl-ins', category: 'possessive', lemma: 'мой', meaningDe: 'mein', context: 'Plural', caseId: 'instrumental', forms: ['моими'] },

  // Demonstrative этот
  { id: 'etot-m-nom', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Maskulin Sg.', caseId: 'nominative', forms: ['этот'] },
  { id: 'etot-m-gen', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Maskulin Sg.', caseId: 'genitive', forms: ['этого'] },
  { id: 'etot-m-dat', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Maskulin Sg.', caseId: 'dative', forms: ['этому'] },
  { id: 'etot-m-acc-in', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Maskulin Sg. · unbelebt', caseId: 'accusative', forms: ['этот'] },
  { id: 'etot-m-acc-an', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Maskulin Sg. · belebt', caseId: 'accusative', forms: ['этого'] },
  { id: 'etot-f-nom', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Feminin Sg.', caseId: 'nominative', forms: ['эта'] },
  { id: 'etot-f-acc', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Feminin Sg.', caseId: 'accusative', forms: ['эту'] },
  { id: 'etot-n-nom', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Neutrum Sg.', caseId: 'nominative', forms: ['это'] },
  { id: 'etot-pl-nom', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Plural', caseId: 'nominative', forms: ['эти'] },
  { id: 'etot-pl-gen', category: 'demonstrative', lemma: 'этот', meaningDe: 'dieser', context: 'Plural', caseId: 'genitive', forms: ['этих'] },

  // Interrogative
  { id: 'kto-gen', category: 'interrogative', lemma: 'кто', meaningDe: 'wer', caseId: 'genitive', forms: ['кого'] },
  { id: 'kto-dat', category: 'interrogative', lemma: 'кто', meaningDe: 'wer', caseId: 'dative', forms: ['кому'] },
  { id: 'kto-acc', category: 'interrogative', lemma: 'кто', meaningDe: 'wer', caseId: 'accusative', forms: ['кого'] },
  { id: 'kto-ins', category: 'interrogative', lemma: 'кто', meaningDe: 'wer', caseId: 'instrumental', forms: ['кем'] },
  { id: 'kto-prep', category: 'interrogative', lemma: 'кто', meaningDe: 'wer', caseId: 'prepositional', forms: ['ком'] },
  { id: 'cto-gen', category: 'interrogative', lemma: 'что', meaningDe: 'was', caseId: 'genitive', forms: ['чего'] },
  { id: 'cto-dat', category: 'interrogative', lemma: 'что', meaningDe: 'was', caseId: 'dative', forms: ['чему'] },
  { id: 'cto-acc', category: 'interrogative', lemma: 'что', meaningDe: 'was', caseId: 'accusative', forms: ['что'] },
  { id: 'cto-ins', category: 'interrogative', lemma: 'что', meaningDe: 'was', caseId: 'instrumental', forms: ['чем'] },
  { id: 'cto-prep', category: 'interrogative', lemma: 'что', meaningDe: 'was', caseId: 'prepositional', forms: ['чём', 'чем'] },
]
