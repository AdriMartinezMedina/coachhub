import type { SessionBlock } from '~/types/tools'

export const totalDuration = (blocks: SessionBlock[]) =>
  blocks.reduce((sum, b) => sum + b.durationMin, 0)

export function moveBlock(blocks: SessionBlock[], id: string, direction: -1 | 1): SessionBlock[] {
  const from = blocks.findIndex((b) => b.id === id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= blocks.length) return blocks
  const next = [...blocks]
  const [moved] = next.splice(from, 1)
  if (moved) next.splice(to, 0, moved)
  return next
}

export const clampMinutes = (n: number) =>
  Number.isFinite(n) ? Math.min(240, Math.max(1, Math.round(n))) : 1

export const updateBlock = (
  blocks: SessionBlock[],
  id: string,
  patch: Partial<Omit<SessionBlock, 'id'>>,
): SessionBlock[] =>
  blocks.map((b) =>
    b.id === id
      ? { ...b, ...patch, durationMin: clampMinutes(patch.durationMin ?? b.durationMin) }
      : b,
  )

export const removeBlock = (blocks: SessionBlock[], id: string) => blocks.filter((b) => b.id !== id)
