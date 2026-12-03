import { isNativePlatform } from './isNativePlatform'

export interface PlatformFiles {
  /** Descarga/guarda un archivo generado en el dispositivo. */
  saveBlob(blob: Blob, filename: string): Promise<void>
  /** Comparte texto; devuelve false si la plataforma no puede compartir. */
  shareText(title: string, text: string): Promise<boolean>
  /** Abre el diálogo de impresión/PDF del sistema. */
  print(): void
}

const webFiles: PlatformFiles = {
  async saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },
  async shareText(title, text) {
    if (typeof navigator.share !== 'function') return false
    try {
      await navigator.share({ title, text })
      return true
    } catch {
      return false
    }
  },
  print: () => window.print(),
}

const nativeFiles: PlatformFiles = {
  async saveBlob(blob, filename) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'),
      import('@capacitor/share'),
    ])
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
    const { uri } = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache })
    await Share.share({ title: filename, files: [uri] })
  },
  async shareText(title, text) {
    try {
      const { Share } = await import('@capacitor/share')
      await Share.share({ title, text })
      return true
    } catch {
      return false
    }
  },
  // WebView de Android/iOS: window.print() abre el diálogo del sistema.
  print: () => window.print(),
}

/** Archivos y compartir: Share + Filesystem en nativo, descarga/Web Share en web. */
export function usePlatformFiles(): PlatformFiles {
  return isNativePlatform() ? nativeFiles : webFiles
}
