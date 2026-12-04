// Tema de Nuxt UI alineado con el design system de CoachHub: controles de 44 px como mínimo
// (se usa en el campo, con prisa y a veces con guantes), radios de 12 px y peso 600 en acciones.
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'pitch',
      neutral: 'turf',
    },
    button: {
      slots: { base: 'min-h-11 rounded-xl font-semibold' },
      defaultVariants: { size: 'lg' },
    },
    input: {
      slots: { base: 'min-h-11 rounded-xl' },
      defaultVariants: { size: 'lg' },
    },
    select: {
      slots: { base: 'min-h-11 rounded-xl' },
      defaultVariants: { size: 'lg' },
    },
    textarea: {
      slots: { base: 'rounded-xl' },
      defaultVariants: { size: 'lg' },
    },
    badge: {
      slots: { base: 'rounded-full font-semibold' },
    },
    card: {
      slots: { root: 'rounded-2xl shadow-card', body: 'p-4 sm:p-6' },
    },
    modal: {
      slots: { content: 'rounded-2xl' },
    },
    formField: {
      slots: { label: 'font-semibold' },
    },
    breadcrumb: {
      slots: { link: 'min-h-8' },
    },
  },
})
