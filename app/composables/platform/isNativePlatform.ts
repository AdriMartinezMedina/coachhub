import { Capacitor } from '@capacitor/core'

/** True dentro de la app empaquetada con Capacitor (Android/iOS). */
export function isNativePlatform(): boolean {
  return import.meta.client && Capacitor.isNativePlatform()
}
