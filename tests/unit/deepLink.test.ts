import { describe, expect, it } from 'vitest'
import { deepLinkPath } from '../../app/utils/deepLink'

describe('deepLinkPath', () => {
  it('traduce el esquema propio y https', () => {
    expect(deepLinkPath('coachhub://ejercicios/rondo-4-vs-1')).toBe('/ejercicios/rondo-4-vs-1')
    expect(deepLinkPath('https://coachhub.app/herramientas/pizarra?x=1')).toBe(
      '/herramientas/pizarra?x=1',
    )
    expect(deepLinkPath('coachhub://')).toBe('/')
  })

  it('rechaza entradas no válidas', () => {
    expect(deepLinkPath('no es url')).toBeNull()
  })
})
