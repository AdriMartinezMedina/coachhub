/** Estado de conectividad reactivo (solo cliente; la app es SPA). */
export function useOnline() {
  const online = useState('online', () => (import.meta.client ? navigator.onLine : true))

  if (import.meta.client) {
    onMounted(() => {
      online.value = navigator.onLine
      const up = () => (online.value = true)
      const down = () => (online.value = false)
      window.addEventListener('online', up)
      window.addEventListener('offline', down)
      onBeforeUnmount(() => {
        window.removeEventListener('online', up)
        window.removeEventListener('offline', down)
      })
    })
  }
  return online
}
