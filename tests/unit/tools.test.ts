import { describe, expect, it } from 'vitest'
import type { KeyValueStorage } from '../../app/composables/platform/usePlatformStorage'
import { createLocalToolDocs } from '../../app/services/localToolDocs'
import { createSyncQueue } from '../../app/services/syncQueue'
import { createSyncedToolDocs } from '../../app/services/syncedToolDocs'
import { docToRow, rowToDoc } from '../../app/services/supabaseToolDocs'
import type { ToolDocsRepository } from '../../app/services/types'
import type { BoardDoc, ToolDoc, ToolDocOp } from '../../app/types/tools'
import {
  addArrow,
  addItem,
  addZone,
  emptyBoard,
  moveItem,
  removeElement,
  toPercent,
} from '../../app/utils/board'
import { buildDiagramGeometry } from '../../app/utils/diagram'
import { canRedo, canUndo, commit, createHistory, redo, undo } from '../../app/utils/history'
import { moveBlock, totalDuration, updateBlock } from '../../app/utils/session'
import {
  buildIntervalPlan,
  buildSessionPlan,
  formatClock,
  initialTimerState,
  startTimer,
  tickTimer,
} from '../../app/utils/timer'

const memoryStorage = (): KeyValueStorage => {
  const data = new Map<string, string>()
  return {
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => void data.set(k, v),
    remove: async (k) => void data.delete(k),
  }
}

describe('history', () => {
  it('deshace y rehace, y descarta el futuro al confirmar un cambio nuevo', () => {
    let h = createHistory(1)
    h = commit(commit(h, 2), 3)
    expect(canUndo(h)).toBe(true)
    h = undo(undo(h))
    expect(h.present).toBe(1)
    expect(canUndo(h)).toBe(false)
    h = redo(h)
    expect(h.present).toBe(2)
    expect(canRedo(h)).toBe(true)
    h = commit(h, 9)
    expect(canRedo(h)).toBe(false)
    expect(undo(h).present).toBe(2)
  })
})

describe('board', () => {
  it('numera jugadores por tipo y mueve/borra elementos', () => {
    let d = emptyBoard('f7')
    d = addItem(d, 'player', 10, 20, 'a')
    d = addItem(d, 'player', 120, -5, 'b')
    d = addItem(d, 'opponent', 50, 50, 'c')
    expect(d.items.map((i) => i.label)).toEqual(['1', '2', '1'])
    expect(d.items[1]).toMatchObject({ x: 100, y: 0 })
    d = moveItem(d, 'a', 30, 40)
    expect(d.items[0]).toMatchObject({ x: 30, y: 40 })
    expect(removeElement(d, 'a').items).toHaveLength(2)
  })

  it('ignora flechas y zonas demasiado pequeñas y normaliza zonas', () => {
    const d = emptyBoard('full')
    expect(addArrow(d, 'pass', [10, 10], [10.5, 10.5], 'x')).toBe(d)
    expect(addArrow(d, 'pass', [10, 10], [50, 10], 'x').arrows).toHaveLength(1)
    expect(addZone(d, [20, 20], [21, 21], 'blue', 'z')).toBe(d)
    expect(addZone(d, [60, 70], [20, 30], 'red', 'z').zones[0]).toMatchObject({
      x: 20,
      y: 30,
      w: 40,
      h: 40,
    })
  })

  it('convierte coordenadas de pantalla a porcentaje con límites', () => {
    const rect = { left: 100, top: 50, width: 200, height: 100 }
    expect(toPercent(200, 100, rect)).toEqual([50, 50])
    expect(toPercent(0, 999, rect)).toEqual([0, 100])
  })

  it('los formatos F7/F8 tienen su propio tamaño de campo', () => {
    const size = (f: 'full' | 'f8' | 'f7') =>
      buildDiagramGeometry({ field: f, items: [], arrows: [] }).width
    expect(size('f7')).toBeLessThan(size('f8'))
    expect(size('f8')).toBeLessThan(size('full'))
  })
})

describe('session', () => {
  const blocks = [
    { id: 'a', title: 'A', durationMin: 10, notes: '' },
    { id: 'b', title: 'B', durationMin: 15, notes: '' },
  ]
  it('suma la duración y reordena sin salirse de los límites', () => {
    expect(totalDuration(blocks)).toBe(25)
    expect(moveBlock(blocks, 'a', 1).map((b) => b.id)).toEqual(['b', 'a'])
    expect(moveBlock(blocks, 'a', -1)).toBe(blocks)
  })
  it('acota la duración editada', () => {
    expect(updateBlock(blocks, 'a', { durationMin: 0 })[0]?.durationMin).toBe(1)
    expect(updateBlock(blocks, 'a', { durationMin: 999 })[0]?.durationMin).toBe(240)
  })
})

describe('timer', () => {
  const labels = { workLabel: 'W', restLabel: 'R' }
  it('construye intervalos sin descanso tras la última ronda', () => {
    const plan = buildIntervalPlan({ workSeconds: 30, restSeconds: 10, rounds: 3, ...labels })
    expect(plan.map((s) => s.kind)).toEqual(['work', 'rest', 'work', 'rest', 'work'])
    expect(buildSessionPlan([{ id: 'a', title: 'A', durationMin: 2, notes: '' }])[0]?.seconds).toBe(
      120,
    )
  })

  it('avanza por tramos, avisa a 3 s y termina emitiendo los eventos', () => {
    const plan = buildIntervalPlan({ workSeconds: 10, restSeconds: 5, rounds: 2, ...labels })
    let s = startTimer(initialTimerState(plan))
    let r = tickTimer(plan, s, 7500)
    expect(r.events).toEqual(['warning'])
    s = r.state
    r = tickTimer(plan, s, 3000)
    expect(r.state).toMatchObject({ index: 1, remainingMs: 4500 })
    expect(r.events).toEqual(['segment-start'])
    r = tickTimer(plan, r.state, 60_000)
    expect(r.state.status).toBe('finished')
    expect(r.events).toEqual(['segment-start', 'finished'])
  })

  it('no avanza en pausa y formatea el reloj', () => {
    const plan = buildIntervalPlan({ workSeconds: 10, restSeconds: 0, rounds: 1, ...labels })
    const idle = initialTimerState(plan)
    expect(tickTimer(plan, idle, 5000).state).toBe(idle)
    expect(formatClock(65)).toBe('01:05')
    expect(formatClock(0.2)).toBe('00:01')
  })
})

const board = (id: string, name = 'Pizarra'): BoardDoc => ({
  id,
  kind: 'board',
  name,
  data: addItem(emptyBoard('full'), 'ball', 50, 50, 'i1'),
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

describe('tool documents', () => {
  it('guarda en local, ignora documentos corruptos y aísla por propietario', async () => {
    const storage = memoryStorage()
    const repo = createLocalToolDocs(storage, 'u1')
    await repo.upsert(board('b1'))
    await repo.upsert(board('b1', 'Renombrada'))
    expect(await repo.list()).toHaveLength(1)
    expect((await repo.list())[0]?.name).toBe('Renombrada')
    await storage.set('coachhub:u1:tooldocs', JSON.stringify([{ id: 1 }, board('ok')]))
    expect((await repo.list()).map((d) => d.id)).toEqual(['ok'])
    expect(await createLocalToolDocs(storage, 'u2').list()).toEqual([])
  })

  it('mapea filas de Supabase en ambos sentidos', () => {
    const doc = board('b1')
    expect(rowToDoc(docToRow(doc, 'user-1'))).toEqual(doc)
    expect(() => rowToDoc({ ...docToRow(doc, 'u'), kind: 'otro' })).toThrow()
  })

  const fakeRemote = () => {
    const docs = new Map<string, ToolDoc>()
    const repo: ToolDocsRepository = {
      list: async () => [...docs.values()],
      upsert: async (d) => void docs.set(d.id, d),
      remove: async (id) => void docs.delete(id),
    }
    return { repo, docs }
  }

  it('sin remoto funciona como repositorio local', async () => {
    const storage = memoryStorage()
    const synced = createSyncedToolDocs(
      createLocalToolDocs(storage, 'guest'),
      null,
      createSyncQueue<ToolDocOp>(storage, 'q'),
    )
    await synced.upsert(board('b1'))
    expect(await synced.list()).toHaveLength(1)
    expect(await synced.pendingCount()).toBe(0)
  })

  it('encola sin conexión, envía al recuperarla y no resucita borrados', async () => {
    const storage = memoryStorage()
    const { repo, docs } = fakeRemote()
    let online = false
    const flaky: ToolDocsRepository = {
      list: () => repo.list(),
      upsert: (d) => (online ? repo.upsert(d) : Promise.reject(new Error('offline'))),
      remove: (id) => (online ? repo.remove(id) : Promise.reject(new Error('offline'))),
    }
    const synced = createSyncedToolDocs(
      createLocalToolDocs(storage, 'u1'),
      flaky,
      createSyncQueue<ToolDocOp>(storage, 'q'),
    )
    await synced.upsert(board('b1'))
    await synced.upsert(board('b2'))
    await synced.remove('b2')
    expect(await synced.sync()).toEqual({ pending: 3 })
    expect(docs.size).toBe(0)

    online = true
    expect(await synced.sync()).toEqual({ pending: 0 })
    expect([...docs.keys()]).toEqual(['b1'])
    expect((await synced.list()).map((d) => d.id)).toEqual(['b1'])
  })
})
