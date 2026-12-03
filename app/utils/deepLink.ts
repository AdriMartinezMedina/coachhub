/** Convierte una URL entrante (esquema propio o https) en una ruta interna segura. */
export function deepLinkPath(url: string): string | null {
  try {
    const u = new URL(url)
    const raw = u.protocol === 'coachhub:' ? `/${u.host}${u.pathname}` : u.pathname
    const path = raw.replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/'
    return path.startsWith('/') ? `${path}${u.search}` : null
  } catch {
    return null
  }
}
