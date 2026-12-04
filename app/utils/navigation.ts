import type { NavArea, NavGroup, NavItem } from '~/types/navigation'

export const mainNav: NavItem[] = [
  { key: 'home', to: '/', icon: 'i-lucide-house', primary: true },
  { key: 'methodologies', to: '/metodologias', icon: 'i-lucide-book-open', area: 'know' },
  {
    key: 'exercises',
    to: '/ejercicios',
    icon: 'i-lucide-dumbbell',
    primary: true,
    area: 'prepare',
  },
  { key: 'tactics', to: '/tacticas', icon: 'i-lucide-network', area: 'know' },
  { key: 'teaching', to: '/ensenar', icon: 'i-lucide-message-square-text', area: 'know' },
  { key: 'matchSituations', to: '/partido', icon: 'i-lucide-siren', area: 'know' },
  { key: 'planning', to: '/planificacion', icon: 'i-lucide-calendar-days', area: 'know' },
  { key: 'fitness', to: '/fisico', icon: 'i-lucide-heart-pulse', area: 'know' },
  { key: 'goalkeepers', to: '/porteros', icon: 'i-lucide-hand', area: 'know' },
  { key: 'psychology', to: '/psicologia', icon: 'i-lucide-brain', area: 'know' },
  { key: 'analysis', to: '/analisis', icon: 'i-lucide-chart-no-axes-column', area: 'know' },
  { key: 'rules', to: '/reglamento', icon: 'i-lucide-scale', area: 'know' },
  { key: 'glossary', to: '/glosario', icon: 'i-lucide-spell-check', area: 'know' },
  { key: 'tools', to: '/herramientas', icon: 'i-lucide-wrench', primary: true, area: 'prepare' },
  { key: 'myZone', to: '/mi-zona', icon: 'i-lucide-user-round', primary: true, area: 'zone' },
]

/** Herramientas: accesos directos en la navegación agrupada (no son secciones de contenido). */
export const toolNav: NavItem[] = [
  { key: 'board', to: '/herramientas/pizarra', icon: 'i-lucide-presentation', area: 'prepare' },
  { key: 'sessions', to: '/herramientas/sesiones', icon: 'i-lucide-list-checks', area: 'prepare' },
  { key: 'timer', to: '/herramientas/cronometro', icon: 'i-lucide-timer', area: 'prepare' },
  { key: 'team', to: '/herramientas/equipo', icon: 'i-lucide-users', area: 'manage' },
]

const byKey = (key: string) => [...mainNav, ...toolNav].find((i) => i.key === key)!

/** Navegación agrupada por áreas: barra lateral (escritorio) y hoja «Más» (móvil). */
export const navGroups: NavGroup[] = [
  {
    area: 'know',
    items: [
      'methodologies',
      'tactics',
      'teaching',
      'matchSituations',
      'planning',
      'fitness',
      'goalkeepers',
      'psychology',
      'analysis',
      'rules',
      'glossary',
    ].map(byKey),
  },
  { area: 'prepare', items: ['exercises', 'board', 'sessions', 'timer'].map(byKey) },
  { area: 'manage', items: ['team'].map(byKey) },
  { area: 'zone', items: ['myZone'].map(byKey) },
]

/** ¿La ruta `path` pertenece al item `to`? Inicio solo coincide consigo mismo. */
export function isNavActive(to: string, path: string): boolean {
  if (to === '/') return path === '/'
  return path === to || path.startsWith(`${to}/`)
}

/** Área de una ruta, para el eyebrow de la cabecera de página. */
export function areaOf(path: string): NavArea | undefined {
  if (path.startsWith('/herramientas/equipo')) return 'manage'
  if (path.startsWith('/herramientas') || path.startsWith('/ejercicios')) return 'prepare'
  if (path.startsWith('/mi-zona')) return 'zone'
  if (path.startsWith('/buscar') || path === '/') return undefined
  return 'know'
}
