/** Utilidades sobre el cuerpo «minimark» de Nuxt Content: [tag, props, ...hijos]. */
export type MinimarkNode = string | [string, Record<string, unknown>, ...MinimarkNode[]]
export interface MinimarkBody {
  type: string
  value: MinimarkNode[]
  toc?: { links?: { id: string; text: string; depth: number }[] }
}

export interface BodySection {
  id: string
  title: string
  nodes: MinimarkNode[]
}

export function nodeText(node: MinimarkNode): string {
  if (typeof node === 'string') return node
  const [, , ...children] = node
  return children.map(nodeText).join(' ')
}

/** Minutos de lectura aproximados (200 palabras por minuto, mínimo 1). */
export function readingMinutes(body: MinimarkBody | undefined): number {
  if (!body?.value) return 1
  const words = body.value.map(nodeText).join(' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

/** Parte el cuerpo en secciones por cada h2 (el contenido previo al primer h2 va en la sección ''). */
export function splitSections(body: MinimarkBody | undefined): BodySection[] {
  const sections: BodySection[] = []
  let current: BodySection = { id: '', title: '', nodes: [] }
  for (const node of body?.value ?? []) {
    if (Array.isArray(node) && node[0] === 'h2') {
      if (current.nodes.length || current.id) sections.push(current)
      current = {
        id: String(node[1].id ?? ''),
        title: nodeText(node).replace(/\s+/g, ' ').trim(),
        nodes: [],
      }
    } else current.nodes.push(node)
  }
  if (current.nodes.length || current.id) sections.push(current)
  return sections
}

/** Cuerpo con solo los nodos indicados, para pasarlo a <ContentRenderer>. */
export function bodyWith(body: MinimarkBody, nodes: MinimarkNode[]): MinimarkBody {
  return { ...body, value: nodes, toc: undefined }
}
