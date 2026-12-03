/** Rasteriza un SVG en un PNG; el SVG debe usar atributos (no clases CSS) para dibujarse igual. */
export async function svgToPng(svg: SVGSVGElement, targetWidth: number): Promise<Blob> {
  const box = svg.viewBox.baseVal
  const width = targetWidth
  const height = Math.round((targetWidth * box.height) / box.width)
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }),
  )
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('svg-render-failed'))
      img.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')?.drawImage(img, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png-failed'))), 'image/png'),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
