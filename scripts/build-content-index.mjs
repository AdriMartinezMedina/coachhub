// Genera public/content-index.json con el frontmatter ligero de todo el contenido.
// Evita abrir SQLite WASM solo para pintar listados (ver README, Fase 6/8).
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'

const ROOT = 'content'
// El diagrama se incluye: las tarjetas de ejercicio lo muestran en miniatura.
const OMIT = new Set(['material', 'space', 'cover'])
const index = {}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith('.md') ? [join(dir, d.name)] : [],
  )
}

for (const section of readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  index[section.name] = walk(join(ROOT, section.name))
    .map((file) => {
      const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
      const match = /^---\n([\s\S]*?)\n---/.exec(raw)
      if (!match) return null
      const front = parse(match[1])
      const slug = file
        .slice(ROOT.length + 1)
        .replace(/\\/g, '/')
        .replace(/\.md$/, '')
      return {
        path: `/${slug}`,
        ...Object.fromEntries(Object.entries(front).filter(([k]) => !OMIT.has(k))),
      }
    })
    .filter(Boolean)
}

mkdirSync('public', { recursive: true })
writeFileSync('public/content-index.json', JSON.stringify(index))
console.log(`content-index.json: ${Object.values(index).flat().length} entradas`)
