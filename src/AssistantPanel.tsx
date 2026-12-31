import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { availability, canAnalyse, classify, classifyScan, type Availability } from './assistant'
import type { Language } from './copy'
import type { Fact, Notice } from './notices'

const messages = {
  en: {
    scan: 'Analyse scanned pages with AI',
    scanInfo: 'MiniLM checks selected English lines across pages on this device. About 38 MB on first use.',
    scanLoading: 'Checking the document for additional details…',
    scanFailed: 'AI could not finish. You can still check the recognised text and add labels.',
    scanEnglish: 'AI suggestions need English text. Select a recognised line to add a label.',
    report: 'MiniLM suggested {n} labels. Check each one.',
    local: 'MiniLM · About 38 MB on first use · Page {page} only. Check each suggestion.',
    run: 'Suggest labels with AI', download: 'Download model & suggest labels',
    detail: 'On this device · Page {page} only · Check every suggestion.',
    size: 'Optional. The browser may download several GB. Your text stays on this device.',
    unavailable: 'On-device AI is unavailable here. You can label the PDF text yourself.',
    tooLong: 'This page is too long for AI suggestions. Choose a line to label it yourself.',
    loading: 'Preparing the local model and checking this page…', cancel: 'Cancel',
    failed: 'Could not read this page with AI. You can still label the text yourself.',
    done: 'Check the details below. New AI suggestions are marked. Select PDF text to correct a label.',
    empty: 'No additional labels found. Check the original for other details.',
  },
  te: {
    scan: 'AIతో స్కాన్ చేసిన పేజీలను పరిశీలించండి',
    scanInfo: 'MiniLM అన్ని పేజీల్లో ఎంచుకున్న ఇంగ్లీష్ పంక్తులను ఈ పరికరంలోనే పరిశీలిస్తుంది. మొదటిసారి సుమారు 38 MB.',
    scanLoading: 'అదనపు వివరాల కోసం పత్రాన్ని పరిశీలిస్తున్నాం…',
    scanFailed: 'AI పరిశీలన పూర్తి కాలేదు. గుర్తించిన వచనాన్ని సరిచూసి మీరే శీర్షికలు జోడించవచ్చు.',
    scanEnglish: 'AI సూచనలకు ఇంగ్లీష్ వచనం అవసరం. శీర్షిక జోడించడానికి గుర్తించిన పంక్తిని ఎంచుకోండి.',
    report: 'MiniLM ఇచ్చిన {n} సూచనలను సరిచూడండి.',
    local: 'MiniLM · మొదటిసారి సుమారు 38 MB · {page}వ పేజీకి మాత్రమే. సూచనలను సరిచూడండి.',
    run: 'AIతో శీర్షికలు సూచించండి', download: 'మోడల్ డౌన్‌లోడ్ చేసి శీర్షికలు సూచించండి',
    detail: 'ఈ పరికరంలోనే · {page}వ పేజీకి మాత్రమే · ప్రతి సూచనా సరిచూడండి.',
    size: 'ఇది ఐచ్ఛికం. బ్రౌజర్ కొన్ని GBలు డౌన్‌లోడ్ చేయవచ్చు. వచనం మీ పరికరంలోనే ఉంటుంది.',
    unavailable: 'ఇక్కడ పరికరంలో పనిచేసే AI అందుబాటులో లేదు. PDFలో మీరే శీర్షికలు జోడించవచ్చు.',
    tooLong: 'ఈ పేజీలో AI కోసం చాలా ఎక్కువ వచనం ఉంది. మీరే పంక్తిని ఎంచుకుని శీర్షిక జోడించండి.',
    loading: 'మోడల్ సిద్ధం చేసి ఈ పేజీని పరిశీలిస్తున్నాం…', cancel: 'రద్దు',
    failed: 'AI ఈ పేజీని చదవలేకపోయింది. మీరే శీర్షికలు జోడించవచ్చు.',
    done: 'కింది వివరాలు సరిచూడండి. కొత్త AI సూచనలకు గుర్తు ఉంటుంది. మార్చడానికి PDFలోని పంక్తిని ఎంచుకోండి.',
    empty: 'అదనపు శీర్షికలు దొరకలేదు. ఇతర వివరాలకు అసలు పత్రం చూడండి.',
  },
}

export function AssistantPanel({ lang, lines, page, demo, count, add, batch }: {
  batch?: string[][]
  lang: Language, lines: string[], page: number, demo: Notice['demo'], count: number, add: (facts: Fact[]) => void
}) {
  const [ready, setReady] = useState<Availability | undefined>(demo || batch ? 'local' : undefined)
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'failed'>(demo === 'failed' ? 'failed' : 'idle')
  const current = useRef<AbortController | null>(null)
  const t = messages[lang]
  useEffect(() => {
    if (!demo && !batch) void availability().then(setReady)
    return () => current.current?.abort()
  }, [demo, batch])
  async function run() {
    if (!ready) return
    const work = new AbortController()
    current.current = work
    setState('loading')
    try {
      const facts = batch ? await classifyScan(batch, work.signal) : await classify(lines, page, work.signal, ready)
      if (work.signal.aborted) return
      if (ready !== 'local') setReady('available')
      if (facts.length) add(facts)
      setState('done')
    } catch {
      if (!work.signal.aborted) setState('failed')
    }
  }
  if (!ready || (!batch && !lines.length)) return null
  const available = ready === 'available' || ready === 'local'
  let reason = ready === 'unavailable' ? t.unavailable : ''
  if (batch && !batch.some(rows => rows.some(text => /[a-z]{3,}/i.test(text)))) reason = t.scanEnglish
  if (!batch && !canAnalyse(lines)) reason = t.tooLong
  if (demo && count) return <div className="assistant report" role="status">
    <Sparkles size={17}/>{t.report.replace('{n}', String(count))}
  </div>
  return <div className="assistant" aria-live="polite">
    {reason || (state === 'loading' ?
      <><span>{batch ? t.scanLoading : t.loading}</span><button onClick={() => { current.current?.abort(); setState('idle') }}>{t.cancel}</button></>
      : (state === 'done' || batch) && count > 0 ? <span>{t.done}</span> : <>
        <button onClick={run}><Sparkles size={16}/>{batch ? t.scan : available ? t.run : t.download}</button>
        <span>{state === 'failed' ? batch ? t.scanFailed : t.failed : state === 'done' ? t.empty : batch ? t.scanInfo :
          available ? (ready === 'local' ? t.local : t.detail).replace('{page}', String(page + 1)) : t.size}</span>
      </>)}
  </div>
}
