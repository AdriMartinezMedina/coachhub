import { describe, expect, it } from 'vitest'
import { MAX_QUEUE, buildEvent, countByName, pushBounded } from '../../app/utils/analytics'

describe('analytics', () => {
  it('rechaza eventos fuera de la lista y recorta valores', () => {
    expect(buildEvent('keylogger')).toBeNull()
    const ev = buildEvent('search', { q: 'x'.repeat(200), n: 3, obj: { a: 1 } })
    expect(ev?.props.q).toHaveLength(80)
    expect(ev?.props).not.toHaveProperty('obj')
    expect(ev?.props.n).toBe(3)
  })

  it('acota la cola y cuenta por nombre', () => {
    const ev = buildEvent('page_view')!
    let q = [ev]
    for (let i = 0; i < MAX_QUEUE + 5; i++) q = pushBounded(q, ev)
    expect(q).toHaveLength(MAX_QUEUE)
    expect(countByName(q)).toEqual({ page_view: MAX_QUEUE })
  })
})
