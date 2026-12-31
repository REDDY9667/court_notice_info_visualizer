import { createWorker, OEM, PSM, type Worker as TextWorker } from 'tesseract.js'
import type { PDFPageProxy } from 'pdfjs-dist'

export type ScanLine = {
  text: string
  confidence: number
  box: { left: number, top: number, width: number, height: number }
}
export type Progress = { page: number, total: number, fraction: number }

// Create one worker per document. Never reuse a worker between users or files.
export function scanner(signal: AbortSignal, report: (fraction: number) => void) {
  const base = new URL('./ocr/', document.baseURI)
  let worker: TextWorker | undefined
  let stopped = false
  let fail: (error: Error) => void
  const failure = new Promise<never>((_, reject) => { fail = reject })
  const close = () => {
    stopped = true
    void worker?.terminate()
    worker = undefined
  }
  const cancel = () => { close(); fail(Error('ocr')) }
  signal.throwIfAborted()
  signal.addEventListener('abort', cancel, { once: true })

  async function start() {
    const instance = await createWorker(['eng', 'tel'], OEM.LSTM_ONLY, {
      langPath: base.href,
      workerPath: new URL('worker.min.js', base).href,
      corePath: base.href,
      workerBlobURL: false,
      cacheMethod: 'none',
      errorHandler: () => fail(Error('ocr')),
      logger: event => {
        if (!stopped && event.status === 'recognizing text') report(event.progress)
      },
    })
    if (stopped) { await instance.terminate(); throw Error('ocr') }
    worker = instance
    await instance.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK, user_defined_dpi: '220' })
    return instance
  }

  async function read(sheet: PDFPageProxy): Promise<ScanLine[]> {
    signal.throwIfAborted()
    const canvas = document.createElement('canvas')
    const size = sheet.getViewport({ scale: 1 })
    const scale = 2400 / Math.max(size.width, size.height)
    const viewport = sheet.getViewport({ scale })
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    const task = sheet.render({ canvas, viewport, annotationMode: 0 })
    const abortRender = () => task.cancel()
    signal.addEventListener('abort', abortRender, { once: true })
    const timer = setTimeout(cancel, 120_000)
    try {
      await Promise.race([task.promise, failure])
      signal.throwIfAborted()
      const engine = worker ?? await Promise.race([start(), failure])
      const { data } = await Promise.race([engine.recognize(canvas, {}, { blocks: true, text: true }), failure])
      const lines: ScanLine[] = []
      for (const block of data.blocks ?? []) {
        for (const paragraph of block.paragraphs) for (const line of paragraph.lines) {
          const text = line.text.trim().replace(/\s+/g, ' ')
          if (!text || !/[\p{L}\p{N}]/u.test(text)) continue
          const { x0, x1, y0, y1 } = line.bbox
          lines.push({ text, confidence: line.confidence, box: {
            left: x0 / canvas.width, width: (x1 - x0) / canvas.width,
            top: y0 / canvas.height, height: (y1 - y0) / canvas.height,
          } })
        }
      }
      return lines
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort', abortRender)
      canvas.width = canvas.height = 0
    }
  }
  return { read, dispose() { signal.removeEventListener('abort', cancel); close() } }
}
