import { getDocument, GlobalWorkerOptions, OPS } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { Fact, Notice } from './notices'
import { withFormats } from './formats'
import { scanDetails } from './scanDetails'
import type { Field } from './copy'
import type { Progress, scanner, ScanLine } from './ocr'

GlobalWorkerOptions.workerSrc = worker

// Capture the printed value. No date conversion, deadlines or inferred hearing status.
const labels: [Field, RegExp][] = [
  ['hearing', /^(?:date of (?:the )?hearing|(?:next )?hearing date|hearing on|date of appearance)\b\s*[:–-]?\s*([^\s:–-].*)$/i],
  ['issue', /^(?:notice date|issued on|date of issue|date of notice)\b\s*[:–-]?\s*([^\s:–-].*)$/i],
  ['otherDate', /^(?:next date|dated?|order date)\s*[:–-]\s*(.+)$/i],
  ['deadline', /^(?:response period|reply by|response due|deadline)\s*[:–-]\s*(.+)$/i],
  ['cnr', /^CNR(?:\s*(?:No\.?|number))?\s*[:–-]?\s*([A-Z0-9]{16})$/i],
  ['case', /^(?:case|suit|petition|appeal)\s*(?:No\b\.?|number\b|#)\s*[:–-]?\s*([^\s.:–-].*)$/i],
  ['court', /^(?:in the court of (?:the )?|court(?: name)?\s*[:–-]\s*)(.+)$/i],
  ['type', /^(?:notice type|type of notice)\s*[:–-]\s*(.+)$/i],
  ['type', /^((?:notice of|summons for|notice to)\s+.{2,70})$/i],
  ['room', /^(?:location|venue|place of hearing|address of court)\s*[:–-]\s*(.+)$/i],
  ['room', /^(court\s*room (?:no\.? )?.+)$/i],
  ['time', /^(?:hearing time|time)\s*[:–-]\s*(.+)$/i],
  ['parties', /^((?:parties|petitioner|respondent|plaintiff|defendant|applicant)\s*[:–-]\s*.+)$/i],
  ['recipient', /^(?:to|addressee|recipient)\s*[:–-]\s*(.+)$/i],
  ['instruction', /^(?:instructions?|direction)\s*[:–-]\s*(.+)$/i],
  ['instruction', /^((?:you are (?:hereby )?(?:directed|required)|bring a copy|please bring)\b.+)$/i],
]

function extract(pages: string[][]) {
  const facts: Fact[] = []
  pages.forEach((lines, page) => lines.forEach((text, line) => {
    if (text.length > 480 || facts.length >= 80) return
    for (const [field, rule] of labels) {
      const quote = rule.exec(text)?.[1]?.trim()
      if (!quote) continue
      facts.push({ page, line, field, quote })
      break
    }
  }))
  return facts
}

export async function readPdf(file: File, signal: AbortSignal, progress?: (info: Progress) => void): Promise<Notice> {
  if (file.size > 25 * 1024 * 1024) throw Error('size')
  if (!/\.pdf$/i.test(file.name) || !(await file.slice(0, 1024).text()).includes('%PDF-')) throw Error('invalid')
  const data = await file.arrayBuffer()
  signal.throwIfAborted()
  const job = getDocument({
    data, enableXfa: false, useWasm: false, verbosity: 0, maxImageSize: 12_000_000,
  })
  const release = () => { void job.destroy().catch(() => {}) }
  signal.addEventListener('abort', release, { once: true })
  let ocr: ReturnType<typeof scanner> | undefined
  let failed = false
  const scans: Record<number, ScanLine[]> = {}
  try {
    const pdf = await job.promise
    if (pdf.numPages > 20) throw Error('size')
    const pages: string[][] = []
    let count = 0
    let n = 1
    const update = (fraction: number) => progress?.({ page: n, total: pdf.numPages, fraction })
    for (; n <= pdf.numPages; n++) {
      signal.throwIfAborted()
      const sheet = await pdf.getPage(n)
      const items = (await sheet.getTextContent()).items
      const lines: string[] = []
      let text = ''
      let lastY = 0
      let right = 0
      function finish() {
        if (text.trim()) lines.push(text.trim())
        text = ''
        if (lines.length > 1000) throw Error('limit')
      }
      for (const part of items) {
        if (!('str' in part)) continue
        const x = part.transform[4]
        const y = part.transform[5]
        if (text && Math.abs(y - lastY) > Math.max(2, part.height * .5)) finish()
        if (text && x - right > 1 && !text.endsWith(' ')) text += ' '
        text += part.str
        count += part.str.length
        if (count > 150_000) throw Error('limit')
        lastY = y
        right = x + part.width
        if (part.hasEOL) finish()
      }
      finish()
      // Some scanners add a searchable page number above an otherwise image-only document.
      if (lines.join(' ').length < 64 && !failed) {
        const ops = await sheet.getOperatorList()
        if (ops.fnArray.some(op => op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject)) {
          update(0)
          let result: ScanLine[] = []
          try {
            ocr ??= (await import('./ocr')).scanner(signal, update)
            result = await ocr.read(sheet)
          } catch {
            signal.throwIfAborted()
            failed = true
          }
          if (result.length && result.map(row => row.text).join(' ').length >= lines.join(' ').length) {
            if (result.length > 1000) throw Error('limit')
            count += result.reduce((total, row) => total + row.text.length, 0)
            if (count > 150_000) throw Error('limit')
            scans[n - 1] = result
            lines.splice(0, lines.length, ...result.map(row => row.text))
          }
        }
      }
      pages.push(lines)
      sheet.cleanup()
    }
    if (pages.every(lines => !lines.length)) throw Error(failed ? 'ocr' : 'scanned')
    const printed = extract(pages)
    const structured = Object.keys(scans).length || pages.some(rows => rows.some(text =>
      /^(?:caveat\s+(?:no\b|petition)|[\u0c00-\u0c7f])/i.test(text)))
    const facts = withFormats(pages, structured ? scanDetails(pages, printed) : printed)
    return { pages, pdf, facts, scans, ocrFailed: failed }
  } catch (error) {
    signal.removeEventListener('abort', release)
    release()
    if (error instanceof Error && error.name === 'PasswordException') throw Error('locked')
    throw error
  } finally {
    ocr?.dispose()
  }
}
