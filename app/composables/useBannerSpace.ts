import { useElementSize } from '@vueuse/core'
import type { Ref } from 'vue'

/**
 * Los avisos fijos (actualización, analítica) tapan el final de la página: mientras se ven, reservan su
 * altura en `--banner-space-<name>` para que el contenido del final siga siendo alcanzable con scroll.
 */
export function useBannerSpace(name: string, el: Ref<HTMLElement | null>) {
  const { height } = useElementSize(el, undefined, { box: 'border-box' })
  const prop = `--banner-space-${name}`
  watchEffect(() => {
    if (!import.meta.client) return
    document.documentElement.style.setProperty(
      prop,
      `${el.value ? Math.ceil(height.value) + 12 : 0}px`,
    )
  })
  onBeforeUnmount(() => document.documentElement.style.removeProperty(prop))
}
