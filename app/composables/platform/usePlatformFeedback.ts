import { isNativePlatform } from './isNativePlatform'

export type FeedbackKind = 'tick' | 'segment' | 'finish'

export interface PlatformFeedback {
  /** Aviso sonoro + vibración; ambos son opcionales y se degradan sin error. */
  notify(kind: FeedbackKind, options: { sound: boolean; vibrate: boolean }): void
}

const PATTERNS: Record<FeedbackKind, { vibrate: number[]; beeps: [number, number][] }> = {
  tick: { vibrate: [60], beeps: [[880, 0.08]] },
  segment: { vibrate: [200], beeps: [[660, 0.25]] },
  finish: {
    vibrate: [300, 120, 300, 120, 500],
    beeps: [
      [660, 0.2],
      [660, 0.2],
      [880, 0.5],
    ],
  },
}

let audio: AudioContext | null = null

function beep(frequency: number, seconds: number, at: number) {
  const Ctor = window.AudioContext
  if (!Ctor) return
  audio ??= new Ctor()
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.value = frequency
  gain.gain.value = 0.2
  osc.connect(gain).connect(audio.destination)
  osc.start(audio.currentTime + at)
  osc.stop(audio.currentTime + at + seconds)
}

const webFeedback: PlatformFeedback = {
  notify(kind, { sound, vibrate }) {
    const pattern = PATTERNS[kind]
    if (vibrate && typeof navigator.vibrate === 'function') navigator.vibrate(pattern.vibrate)
    if (!sound) return
    let at = 0
    for (const [freq, seconds] of pattern.beeps) {
      beep(freq, seconds, at)
      at += seconds + 0.1
    }
  },
}

const nativeFeedback: PlatformFeedback = {
  notify(kind, options) {
    // El sonido sigue saliendo por Web Audio; la vibración usa el motor háptico nativo.
    webFeedback.notify(kind, { ...options, vibrate: false })
    if (!options.vibrate) return
    void import('@capacitor/haptics').then(({ Haptics, ImpactStyle, NotificationType }) => {
      if (kind === 'finish') return Haptics.notification({ type: NotificationType.Success })
      return Haptics.impact({ style: kind === 'tick' ? ImpactStyle.Light : ImpactStyle.Heavy })
    })
  },
}

/** Sonido y vibración: Haptics en nativo, Web Audio + Vibration API en web. */
export function usePlatformFeedback(): PlatformFeedback {
  return isNativePlatform() ? nativeFeedback : webFeedback
}
