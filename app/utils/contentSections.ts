import type { ContentSectionKey } from '~/types/content'

interface SectionConfig {
  /** Nombre de la colección en content.config.ts */
  collection: ContentSectionKey
  /** Prefijo del path de Nuxt Content (carpeta en /content) */
  contentPrefix: string
  /** Ruta pública de la sección */
  route: string
  icon: string
}

export const contentSections: Record<ContentSectionKey, SectionConfig> = {
  methodologies: {
    collection: 'methodologies',
    contentPrefix: '/methodologies',
    route: '/metodologias',
    icon: 'i-lucide-book-open',
  },
  exercises: {
    collection: 'exercises',
    contentPrefix: '/exercises',
    route: '/ejercicios',
    icon: 'i-lucide-clipboard-list',
  },
  tactics: {
    collection: 'tactics',
    contentPrefix: '/tactics',
    route: '/tacticas',
    icon: 'i-lucide-network',
  },
  teaching: {
    collection: 'teaching',
    contentPrefix: '/teaching',
    route: '/ensenar',
    icon: 'i-lucide-message-square-text',
  },
  matchSituations: {
    collection: 'matchSituations',
    contentPrefix: '/match-situations',
    route: '/partido',
    icon: 'i-lucide-siren',
  },
  glossary: {
    collection: 'glossary',
    contentPrefix: '/glossary',
    route: '/glosario',
    icon: 'i-lucide-spell-check',
  },
}

export const contentSectionKeys = Object.keys(contentSections) as ContentSectionKey[]

export function sectionFromContentPath(path: string): ContentSectionKey | undefined {
  return contentSectionKeys.find((k) => path.startsWith(`${contentSections[k].contentPrefix}/`))
}

/** Convierte un path de Nuxt Content (/tactics/x) en la ruta pública (/tacticas/x). */
export function contentPathToRoute(path: string): string {
  const key = sectionFromContentPath(path)
  if (!key) return path
  const { contentPrefix, route } = contentSections[key]
  return `${route}${path.slice(contentPrefix.length)}`
}
