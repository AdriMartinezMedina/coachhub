export interface NavItem {
  /** Clave i18n bajo `nav.*` y `sections.*` */
  key: string
  to: string
  icon: string
  /** Aparece en la bottom navigation móvil */
  primary?: boolean
}
