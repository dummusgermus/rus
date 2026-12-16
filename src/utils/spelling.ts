/** Minimal Russian spelling adjustments for generated endings. */
export function applySpelling(stem: string, ending: string): string {
  if (!ending) return ending

  const last = stem.at(-1) ?? ''
  const velarOrHush = 'гкхжшчщ'

  // ы → и after г к х ж ш ч щ
  if (velarOrHush.includes(last) && ending.startsWith('ы')) {
    return `и${ending.slice(1)}`
  }

  // unstressed о → е after ж ш ч щ ц in instrumental/prepositional-like endings
  const hush = 'жшчщц'
  if (hush.includes(last) && (ending === 'ом' || ending === 'ой' || ending === 'ое' || ending === 'ого' || ending === 'ому' || ending === 'ом')) {
    if (ending.startsWith('о')) return `е${ending.slice(1)}`
  }

  return ending
}

export function formFromStem(stem: string, ending: string): string {
  return stem + applySpelling(stem, ending)
}
