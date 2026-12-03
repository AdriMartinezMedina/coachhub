import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const site = (process.env.SITE_URL ?? '').replace(/\/$/, '')
if (!site) {
  console.log('[sitemap] SITE_URL no definido: se omite sitemap.xml (build nativo)')
  process.exit(0)
}

const staticRoutes = [
  '/',
  '/metodologias',
  '/ejercicios',
  '/tacticas',
  '/ensenar',
  '/partido',
  '/planificacion',
  '/fisico',
  '/porteros',
  '/psicologia',
  '/analisis',
  '/reglamento',
  '/glosario',
  '/herramientas',
]
const sections = {
  methodologies: '/metodologias',
  exercises: '/ejercicios',
  tactics: '/tacticas',
  teaching: '/ensenar',
  'match-situations': '/partido',
  glossary: '/glosario',
}

const urls = [...staticRoutes]
for (const [dir, route] of Object.entries(sections)) {
  for (const f of readdirSync(join('content', dir)).filter((n) => n.endsWith('.md'))) {
    urls.push(`${route}/${f.replace(/\.md$/, '')}`)
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync('.output/public/sitemap.xml', xml)
writeFileSync(
  '.output/public/robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
)
console.log(`[sitemap] ${urls.length} URLs`)
