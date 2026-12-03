import { describe, expect, it } from 'vitest'
import { contentPathToRoute, sectionFromContentPath } from '../../app/utils/contentSections'

describe('contentSections', () => {
  it('traduce paths de contenido a rutas públicas', () => {
    expect(contentPathToRoute('/tactics/sistema-433')).toBe('/tacticas/sistema-433')
    expect(contentPathToRoute('/match-situations/ir-perdiendo')).toBe('/partido/ir-perdiendo')
  })

  it('devuelve el path original si no pertenece a ninguna sección', () => {
    expect(sectionFromContentPath('/otra/cosa')).toBeUndefined()
    expect(contentPathToRoute('/otra/cosa')).toBe('/otra/cosa')
  })
})
