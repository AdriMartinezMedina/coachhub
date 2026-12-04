import { describe, expect, it } from 'vitest'
import { ageRange, sortAges } from '../../app/utils/ages'
import { readingMinutes, splitSections } from '../../app/utils/contentBody'
import type { MinimarkBody } from '../../app/utils/contentBody'

describe('ages', () => {
  it('ordena categorías de menor a mayor', () => {
    expect(sortAges(['senior', 'alevín', 'cadete'])).toEqual(['alevín', 'cadete', 'senior'])
  })
  it('construye el rango legible', () => {
    const up = (a: string) => a.toUpperCase()
    expect(ageRange(['juvenil', 'infantil', 'cadete'], up)).toBe('INFANTIL – JUVENIL')
    expect(ageRange(['alevín'], up)).toBe('ALEVÍN')
    expect(ageRange([], up)).toBe('')
  })
})

describe('contentBody', () => {
  const body: MinimarkBody = {
    type: 'minimark',
    value: [
      ['p', {}, 'Intro'],
      ['h2', { id: 'situacion' }, 'Situación'],
      ['p', {}, 'Texto de la situación'],
      ['h2', { id: 'decision-recomendada' }, 'Decisión ', ['strong', {}, 'recomendada']],
      ['ul', {}, ['li', {}, 'Uno'], ['li', {}, 'Dos']],
    ],
  }
  it('parte el cuerpo por h2', () => {
    const s = splitSections(body)
    expect(s.map((x) => x.id)).toEqual(['', 'situacion', 'decision-recomendada'])
    expect(s[2]!.title).toBe('Decisión recomendada')
    expect(s[2]!.nodes).toHaveLength(1)
  })
  it('calcula al menos un minuto de lectura', () => {
    expect(readingMinutes(body)).toBe(1)
    expect(readingMinutes(undefined)).toBe(1)
  })
})
