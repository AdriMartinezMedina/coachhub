// Servidor estático mínimo para `.output/public` (rutas limpias y fallback SPA a 200.html).
// Lo usan los e2e (playwright.config.ts) y las capturas; sustituye a `npx serve`, que se caía a mitad
// de ejecuciones largas en Windows.
//
// Uso: node scripts/serve-static.mjs [puerto]
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain',
}

/** Servidor estático mínimo en el propio proceso (rutas limpias y fallback SPA a 200.html). */
export async function serve(port, root = '.output/public') {
  const resolveFile = (url) => {
    const path = decodeURIComponent(new URL(url, 'http://x').pathname)
    for (const candidate of [path, `${path}/index.html`, `${path}.html`]) {
      const file = join(root, candidate)
      if (existsSync(file) && statSync(file).isFile()) return file
    }
    return join(root, '200.html')
  }
  const server = createServer((req, res) => {
    const file = resolveFile(req.url ?? '/')
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  await new Promise((r) => server.listen(port, r))
  return () => server.close()
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 3000)
  await serve(port)
  console.log(`Sirviendo .output/public en http://localhost:${port}`)
}
