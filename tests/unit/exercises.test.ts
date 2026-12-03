import { describe, expect, it } from 'vitest'
import {
  activeFilterCount,
  defaultExerciseFilters,
  filterExercises,
  filtersFromQuery,
  filtersToQuery,
} from '../../app/utils/exerciseFilters'
import { buildDiagramGeometry } from '../../app/utils/diagram'
import type { ExerciseEntry } from '../../app/types/exercise'

const make = (over: Partial<ExerciseEntry>): ExerciseEntry => ({
  path: '/exercises/x',
  title: 'Ejercicio',
  summary: '',
  tags: [],
  ageGroups: [],
  level: 'basic',
  updatedAt: '2026-01-01',
  related: [],
  category: 'technical',
  objective: '',
  players: { min: 4, max: 8 },
  durationMin: 15,
  intensity: 'medium',
  space: '',
  material: [],
  ...over,
})

describe('filtros de ejercicios', () => {
  it('ida y vuelta con query params, omitiendo valores por defecto', () => {
    const f = { ...defaultExerciseFilters(), category: 'game', players: 6, maxDuration: 20 }
    const query = filtersToQuery(f)
    expect(query).toEqual({ cat: 'game', pl: '6', dur: '20' })
    expect(filtersFromQuery(query)).toEqual(f)
    expect(activeFilterCount(f)).toBe(3)
    expect(filtersToQuery(defaultExerciseFilters())).toEqual({})
  })

  it('ignora valores numéricos inválidos', () => {
    expect(filtersFromQuery({ pl: 'abc', dur: '-5' })).toMatchObject({
      players: null,
      maxDuration: null,
    })
  })

  it('combina filtros (AND) y respeta el rango de jugadores', () => {
    const list = [
      make({ title: 'Rondo', category: 'warmup', players: { min: 5, max: 5 }, durationMin: 10 }),
      make({ title: 'Juego', category: 'game', players: { min: 6, max: 12 }, durationMin: 20 }),
      make({ title: 'Remate', category: 'technical', ageGroups: ['cadete'], intensity: 'high' }),
    ]
    const by = (over: object) =>
      filterExercises(list, { ...defaultExerciseFilters(), ...over }).map((e) => e.title)
    expect(by({ players: 5 })).toEqual(['Rondo', 'Remate'])
    expect(by({ players: 10, maxDuration: 20 })).toEqual(['Juego'])
    expect(by({ age: 'alevín' })).toEqual(['Rondo', 'Juego'])
    expect(by({ age: 'cadete', intensity: 'high' })).toEqual(['Remate'])
    expect(by({ q: 'JUEGO' })).toEqual(['Juego'])
  })
})

describe('geometría del diagrama', () => {
  it('escala las coordenadas porcentuales al tamaño del campo y limita los extremos', () => {
    const g = buildDiagramGeometry({
      field: 'box',
      items: [{ type: 'player', x: 50, y: 150 }],
      arrows: [{ type: 'pass', from: [0, 0], to: [100, 50] }],
    })
    expect(g.width).toBe(40)
    expect(g.items[0]).toMatchObject({ cx: 20, cy: 40 })
    expect(g.arrows[0]).toMatchObject({ x1: 0, y1: 0, x2: 40, y2: 20 })
  })

  it('no dibuja líneas con field none', () => {
    expect(buildDiagramGeometry({ field: 'none', items: [], arrows: [] }).lines).toEqual([])
  })
})
