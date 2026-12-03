export interface History<T> {
  past: T[]
  present: T
  future: T[]
}

const LIMIT = 100

export const createHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] })

/** Registra un nuevo estado como paso deshacible. */
export function commit<T>(h: History<T>, next: T): History<T> {
  return { past: [...h.past, h.present].slice(-LIMIT), present: next, future: [] }
}

export const canUndo = <T>(h: History<T>) => h.past.length > 0
export const canRedo = <T>(h: History<T>) => h.future.length > 0

export function undo<T>(h: History<T>): History<T> {
  const previous = h.past[h.past.length - 1]
  if (previous === undefined) return h
  return { past: h.past.slice(0, -1), present: previous, future: [h.present, ...h.future] }
}

export function redo<T>(h: History<T>): History<T> {
  const [next, ...rest] = h.future
  if (next === undefined) return h
  return { past: [...h.past, h.present], present: next, future: rest }
}
