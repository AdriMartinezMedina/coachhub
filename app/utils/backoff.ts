/** Espera (ms) antes del reintento nº `attempt` (0-based): exponencial con tope. */
export function backoffDelay(attempt: number, baseMs = 2000, maxMs = 60_000): number {
  const safe = Math.max(0, Math.floor(attempt))
  return Math.min(maxMs, baseMs * 2 ** safe)
}
