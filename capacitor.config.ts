import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.coachhub.app',
  appName: 'CoachHub',
  webDir: '.output/public',
  plugins: {
    SplashScreen: { launchAutoHide: false, backgroundColor: '#15803d' },
    StatusBar: { overlaysWebView: false },
  },
}

export default config
