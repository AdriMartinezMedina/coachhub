import { isNativePlatform } from './isNativePlatform'

/** Integración con el sistema: barra de estado, splash, botón atrás y deep links. */
export async function initNativeShell(router: {
  push: (to: string) => unknown
  back: () => void
  currentRoute: { value: { path: string } }
}): Promise<void> {
  if (!isNativePlatform()) return
  const [{ App }, { StatusBar, Style }, { SplashScreen }] = await Promise.all([
    import('@capacitor/app'),
    import('@capacitor/status-bar'),
    import('@capacitor/splash-screen'),
  ])

  const applyStatusBar = (dark: boolean) =>
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => undefined)
  const colorMode = useColorMode()
  watch(
    () => colorMode.value,
    (v) => void applyStatusBar(v === 'dark'),
    { immediate: true },
  )

  await App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && router.currentRoute.value.path !== '/') router.back()
    else void App.exitApp()
  })

  // Enlaces coachhub://ruta o https://dominio/ruta abren la ruta equivalente.
  await App.addListener('appUrlOpen', ({ url }) => {
    const path = deepLinkPath(url)
    if (path) void router.push(path)
  })

  await SplashScreen.hide()
}
