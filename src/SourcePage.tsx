import { useEffect, useRef, useState } from 'react'
import type { ScanLine } from './ocr'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

export function SourcePage({ pdf, page, failure, label, region }: {
  pdf: PDFDocumentProxy, page: number, failure: string, label: string, region?: ScanLine['box'] | undefined
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let task: RenderTask | undefined
    let stopped = false
    setLoaded(false)
    setError(false)
    pdf.getPage(page + 1).then(sheet => {
      if (stopped || !canvas.current) return
      const size = sheet.getViewport({ scale: 1 })
      const scale = 1800 / Math.max(size.width, size.height)
      const viewport = sheet.getViewport({ scale })
      canvas.current.width = Math.ceil(viewport.width)
      canvas.current.height = Math.ceil(viewport.height)
      task = sheet.render({ canvas: canvas.current, viewport, annotationMode: 0 })
      return task.promise.then(() => { if (!stopped) setLoaded(true) })
    }).catch(() => { if (!stopped) setError(true) })
    return () => { stopped = true; task?.cancel() }
  }, [pdf, page])
  useEffect(() => {
    const target = marker.current
    const scroller = target?.closest('.paper-area')
    if (loaded && target && scroller) {
      scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientHeight * 0.38
    }
  }, [loaded, region])
  if (error) return <p role="alert">{failure}</p>
  return <div className="source-image"><canvas aria-label={label} ref={canvas} />
    {loaded && region && <span className="scan-mark" ref={marker} aria-hidden="true" style={{
      top: region.top * 100 + '%', left: region.left * 100 + '%',
      height: region.height * 100 + '%', width: region.width * 100 + '%',
    }}/>}
  </div>
}
