import type { NavItem } from '~/types/navigation'

export const mainNav: NavItem[] = [
  { key: 'home', to: '/', icon: 'i-lucide-house', primary: true },
  { key: 'methodologies', to: '/metodologias', icon: 'i-lucide-book-open' },
  { key: 'exercises', to: '/ejercicios', icon: 'i-lucide-dumbbell', primary: true },
  { key: 'tactics', to: '/tacticas', icon: 'i-lucide-network' },
  { key: 'teaching', to: '/ensenar', icon: 'i-lucide-message-square-text' },
  { key: 'matchSituations', to: '/partido', icon: 'i-lucide-siren' },
  { key: 'planning', to: '/planificacion', icon: 'i-lucide-calendar-days' },
  { key: 'fitness', to: '/fisico', icon: 'i-lucide-heart-pulse' },
  { key: 'goalkeepers', to: '/porteros', icon: 'i-lucide-hand' },
  { key: 'psychology', to: '/psicologia', icon: 'i-lucide-brain' },
  { key: 'analysis', to: '/analisis', icon: 'i-lucide-chart-no-axes-column' },
  { key: 'rules', to: '/reglamento', icon: 'i-lucide-scale' },
  { key: 'glossary', to: '/glosario', icon: 'i-lucide-spell-check' },
  { key: 'tools', to: '/herramientas', icon: 'i-lucide-wrench', primary: true },
  { key: 'myZone', to: '/mi-zona', icon: 'i-lucide-user-round', primary: true },
]
