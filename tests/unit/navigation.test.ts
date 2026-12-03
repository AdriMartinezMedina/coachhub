import { describe, expect, it } from 'vitest'
import { mainNav } from '../../app/utils/navigation'

describe('mainNav', () => {
  it('tiene claves y rutas únicas', () => {
    expect(new Set(mainNav.map((i) => i.key)).size).toBe(mainNav.length)
    expect(new Set(mainNav.map((i) => i.to)).size).toBe(mainNav.length)
  })

  it('expone 4 accesos primarios (+ "Más") para la bottom nav', () => {
    expect(mainNav.filter((i) => i.primary)).toHaveLength(4)
  })
})
