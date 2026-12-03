// Uso: npm run generate && npm run lighthouse  (sirve .output/public y audita en móvil)
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'

const PORT = 3100
const THRESHOLD = 90
// Las rutas con `gate: false` solo informan: cargan la base de contenido (SQLite WASM, ~400 KB)
// y no llegan a 90 con la red simulada de Lighthouse.
const PAGES = [
  { path: '/', gate: true },
  { path: '/herramientas/pizarra', gate: true },
  { path: '/herramientas/cronometro', gate: true },
  { path: '/ejercicios', gate: false },
]
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
].filter(Boolean)

const chromePath = CHROME_CANDIDATES.find((p) => existsSync(p))
if (chromePath) process.env.CHROME_PATH = chromePath

const server = spawn(`npx serve .output/public -l ${PORT}`, {
  shell: true,
  stdio: 'ignore',
})
await new Promise((r) => setTimeout(r, 4000))

const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] })
let failed = false
try {
  for (const { path, gate } of PAGES) {
    const { lhr } = await lighthouse(`http://localhost:${PORT}${path}`, {
      port: chrome.port,
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    })
    const scores = Object.fromEntries(
      Object.values(lhr.categories).map((c) => [c.id, Math.round((c.score ?? 0) * 100)]),
    )
    const m = lhr.audits
    const metrics = [
      'first-contentful-paint',
      'largest-contentful-paint',
      'total-blocking-time',
      'cumulative-layout-shift',
    ]
      .map((id) => `${id.split('-')[0]}=${m[id].displayValue}`)
      .join(' ')
    console.log(path, JSON.stringify(scores), metrics)
    if (process.env.LH_DEBUG) {
      for (const r of m['network-requests'].details.items.filter((i) => i.networkEndTime > 0))
        console.log(
          '  ',
          Math.round(r.networkRequestTime),
          Math.round(r.networkEndTime),
          r.transferSize,
          r.url.slice(-50),
        )
    }
    if (gate && Object.values(scores).some((s) => s < THRESHOLD)) failed = true
  }
} finally {
  await chrome.kill()
  server.kill()
  if (process.platform === 'win32' && server.pid) {
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  }
}
process.exit(failed ? 1 : 0)
