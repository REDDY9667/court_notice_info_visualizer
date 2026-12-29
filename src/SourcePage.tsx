import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

export function SourcePage({ pdf, page, failure, label }: {
  pdf: PDFDocumentProxy, page: number, failure: string, label: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let task: RenderTask | undefined
    let stopped = false
    pdf.getPage(page + 1).then(sheet => {
      if (stopped || !canvas.current) return
      const size = sheet.getViewport({ scale: 1 })
      const scale = 1800 / Math.max(size.width, size.height)
      const viewport = sheet.getViewport({ scale })
      canvas.current.width = Math.ceil(viewport.width)
      canvas.current.height = Math.ceil(viewport.height)
      task = sheet.render({ canvas: canvas.current, viewport, annotationMode: 0 })
      return task.promise
    }).catch(() => { if (!stopped) setError(true) })
    return () => { stopped = true; task?.cancel() }
  }, [pdf, page])
  return error ? <p role="alert">{failure}</p> : <canvas aria-label={label} ref={canvas} />
}
