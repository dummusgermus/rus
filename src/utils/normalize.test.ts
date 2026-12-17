import { describe, expect, it } from 'vitest'
import { formsMatch, normalizeRu } from './normalize'

describe('normalizeRu', () => {
  it('strips stress and case', () => {
    expect(normalizeRu("Пи'шешь")).toBe('пишешь')
  })
  it('treats ё as е by default', () => {
    expect(normalizeRu('шёл')).toBe('шел')
    expect(formsMatch('шел', ['шёл'])).toBe(true)
  })
})
