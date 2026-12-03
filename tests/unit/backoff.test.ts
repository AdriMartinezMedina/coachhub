import { describe, expect, it } from 'vitest'
import { backoffDelay } from '../../app/utils/backoff'

describe('backoffDelay', () => {
  it('crece de forma exponencial', () => {
    expect([0, 1, 2, 3].map((n) => backoffDelay(n))).toEqual([2000, 4000, 8000, 16000])
  })

  it('respeta el tope y entradas inválidas', () => {
    expect(backoffDelay(20)).toBe(60_000)
    expect(backoffDelay(-3)).toBe(2000)
  })
})
