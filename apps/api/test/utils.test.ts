import { describe, expect, test } from 'bun:test'
import { parseQuality, parseOptionalInt } from '../src/utils'

describe('parseQuality', () => {
  test('clamps values', () => {
    expect(parseQuality('120')).toBe(100)
    expect(parseQuality('0')).toBe(1)
    expect(parseQuality(null, 80)).toBe(80)
  })
})

describe('parseOptionalInt', () => {
  test('returns undefined for invalid', () => {
    expect(parseOptionalInt(null)).toBeUndefined()
    expect(parseOptionalInt('abc')).toBeUndefined()
  })

  test('parses positive integers', () => {
    expect(parseOptionalInt('1080')).toBe(1080)
  })
})
