/** Áreas de la app: Saber, Preparar, Gestionar y Mi zona. */
export type NavArea = 'know' | 'prepare' | 'manage' | 'zone'

export interface NavItem {
  /** Clave i18n bajo `nav.*` y `sections.*` */
  key: string
  to: string
  icon: string
  /** Aparece en la bottom navigation móvil */
  primary?: boolean
  /** Área a la que pertenece (ausente en Inicio) */
  area?: NavArea
}

export interface NavGroup {
  area: NavArea
  items: NavItem[]
}
