import { isNativePlatform } from './isNativePlatform'

export interface PlatformNotifications {
  /** Programa un aviso local para dentro de `seconds`; sustituye al anterior. */
  scheduleIn(seconds: number, title: string, body: string): Promise<void>
  cancel(): Promise<void>
}

const NOTIFICATION_ID = 1001

const noopNotifications: PlatformNotifications = {
  scheduleIn: async () => undefined,
  cancel: async () => undefined,
}

const nativeNotifications: PlatformNotifications = {
  async scheduleIn(seconds, title, body) {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const { display } = await LocalNotifications.requestPermissions()
    if (display !== 'granted') return
    await LocalNotifications.cancel({ notifications: [{ id: NOTIFICATION_ID }] })
    await LocalNotifications.schedule({
      notifications: [
        {
          id: NOTIFICATION_ID,
          title,
          body,
          schedule: { at: new Date(Date.now() + seconds * 1000) },
        },
      ],
    })
  },
  async cancel() {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    await LocalNotifications.cancel({ notifications: [{ id: NOTIFICATION_ID }] })
  },
}

/** Avisos con la app en segundo plano: solo nativo; en web no hace nada. */
export function usePlatformNotifications(): PlatformNotifications {
  return isNativePlatform() ? nativeNotifications : noopNotifications
}
