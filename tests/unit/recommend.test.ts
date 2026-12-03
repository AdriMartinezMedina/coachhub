import { describe, expect, it } from 'vitest'
import type { ContentEntry } from '../../app/types/content'
import { recommend } from '../../app/utils/recommend'

const entry = (path: string, over: Partial<ContentEntry> = {}): ContentEntry => ({
  path,
  title: path,
  summary: '',
  tags: [],
  ageGroups: [],
  level: 'basic',
  updatedAt: '2026-01-01',
  related: [],
  ...over,
})

describe('recommend', () => {
  it('prioriza la categoría del entrenador y descarta las que no encajan', () => {
    const list = [
      entry('/a', { ageGroups: ['senior'] }),
      entry('/b', { ageGroups: ['alevín'] }),
      entry('/c'),
    ]
    expect(recommend(list, 'alevín', []).map((e) => e.path)).toEqual(['/b', '/c'])
  })

  it('usa las etiquetas de los favoritos y no repite los favoritos', () => {
    const list = [
      entry('/fav', { tags: ['pressing'] }),
      entry('/x', { tags: ['pressing'], level: 'advanced' }),
      entry('/y', { tags: ['otra'], level: 'advanced' }),
    ]
    expect(recommend(list, 'all', ['/fav']).map((e) => e.path)).toEqual(['/x', '/y'])
  })

  it('respeta el límite', () => {
    const list = Array.from({ length: 10 }, (_, i) => entry(`/e${i}`))
    expect(recommend(list, 'all', [], 3)).toHaveLength(3)
  })
})
