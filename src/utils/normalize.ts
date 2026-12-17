/** Normalize Russian user/dictionary strings for answer comparison. */
export function stripStress(s: string): string {
  return s.replace(/['\u0300\u0301\u0303]/g, '')
}

/** Prefer stressed dictionary form for UI; fall back to bare lemma. */
export function displayLemma(entry: { lemma: string; accented?: string }): string {
  return entry.accented || entry.lemma
}

export interface NormalizeOptions {
  ignoreYo?: boolean
}

export function normalizeRu(input: string, opts: NormalizeOptions = {}): string {
  let s = stripStress(input).trim().replace(/\s+/g, ' ').toLowerCase()
  if (opts.ignoreYo !== false) {
    s = s.replace(/ё/g, 'е')
  }
  return s
}

export function formsMatch(
  answer: string,
  accepted: string[],
  opts?: NormalizeOptions,
): boolean {
  const n = normalizeRu(answer, opts)
  return accepted.some((a) => normalizeRu(a, opts) === n)
}
