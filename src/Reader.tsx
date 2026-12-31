import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle, CalendarDays, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, CircleAlert,
  Clock3, FileText, Hash, Info, Landmark, ListChecks, MapPin, Maximize2, Minus,
  Plus, TextSearch, UserRound, X,
} from 'lucide-react'
import { localAI, mergeSuggestions } from './assistant'
import { demoTelugu } from './demo'
import { Brief } from './Brief'
import { AssistantPanel } from './AssistantPanel'
import { SourcePage } from './SourcePage'
import { copy, type Field, type Language } from './copy'
import { dateFields, type Fact, type Notice } from './notices'

const icons = {
  appearance: CalendarDays, meeting: CalendarDays, period: Clock3, due: CalendarClock,
  seat: MapPin, caveator: UserRound, respondent: UserRound, provision: Landmark, filed: CalendarDays,
  plot: MapPin, agreement: FileText, sale: FileText, request: ListChecks, counsel: UserRound,
  type: FileText, cnr: Hash, parties: UserRound, deadline: Clock3,
  hearing: CalendarDays, issue: FileText, update: FileText, revised: CalendarDays,
  previous: CalendarDays, court: Landmark, room: MapPin, case: Hash, instruction: ListChecks,
  recipient: UserRound, time: Clock3, otherDate: CalendarClock, unclear: CircleAlert,
}

export function SampleChoice({ lang, index, change }: {
  lang: Language, index: number, change: (value: number) => void
}) {
  const t = copy[lang]
  return <label className="choose">
    <FileText size={17} />
    <select aria-label={t.sampleChoice} value={index} onChange={e => change(Number(e.target.value))}>
      {t.examples.map((name, i) => <option key={i} value={i}>{name}</option>)}
    </select>
    <ChevronDown size={16} />
  </label>
}

function highlight(text: string, quote: string) {
  const start = text.indexOf(quote)
  if (start < 0) return text
  return <>{text.slice(0, start)}<mark>{quote}</mark>{text.slice(start + quote.length)}</>
}

const template: Field[] = ['type', 'court', 'case', 'cnr', 'parties', 'recipient', 'hearing',
  'time', 'room', 'instruction', 'issue', 'deadline', 'otherDate', 'seat', 'caveator', 'respondent', 'provision', 'filed',
  'plot', 'sale', 'agreement', 'request', 'counsel', 'appearance', 'meeting', 'due', 'period']

export function Reader({ lang, notice }: { lang: Language, notice: Notice }) {
  const t = copy[lang]
  const [timeline, setTimeline] = useState(false)
  const [selected, setSelected] = useState(0)
  const [zoom, setZoom] = useState(1)
  const modal = useRef<HTMLDialogElement>(null)
  const source = useRef<HTMLDivElement>(null)
  const { pages, pdf } = notice
  const [facts, setFacts] = useState(notice.facts)
  const [scanView, setScanView] = useState(false)
  const [renderPage, setRenderPage] = useState(false)
  const [lineIndex, setLineIndex] = useState(0)
  const [label, setLabel] = useState<Field>('hearing')
  const assign = useRef<HTMLDialogElement>(null)
  const missing = template.slice(0, 10).filter(key => !facts.some(f => f.field === key))
  const active = facts[selected]
  const [page, setPage] = useState(active?.page ?? 0)
  const scan = notice.scans?.[page]
  const scanCount = Object.keys(notice.scans ?? {}).length
  const batch = scanCount && localAI ? pages : undefined
  const first = active?.page === page ? scan?.[active.line]?.box : undefined
  const last = active?.through !== undefined ? scan?.[active.through]?.box : undefined
  const region = first && last ? { left: Math.min(first.left,last.left), top: first.top,
    width: Math.max(last.left + last.width,first.left + first.width) - Math.min(first.left,last.left),
    height: last.top + last.height - first.top } : first
  const plots = facts.filter(f => f.plot)
  const maxArea = Math.max(1, ...plots.map(f => f.plot!.area))
  const isCaveat = facts.some(f => f.field === 'type' && /^caveat/i.test(f.quote))
  const changed = facts.some(f => f.field === 'revised')
  const review = facts.some(f => f.field === 'unclear')
  const rows = facts.map((fact, i) => ({ fact, i })).filter(({ fact }) =>
    !timeline || dateFields.has(fact.field))
  if (batch && !timeline) rows.sort((a, b) => Number(!!b.fact.ai) - Number(!!a.fact.ai))
  const chronological = !!scanCount && timeline && rows.length > 0 && rows.every(r => r.fact.stamp !== undefined)
  if (chronological) rows.sort((a,b) => a.fact.stamp! - b.fact.stamp!)
  else if (timeline && pdf) rows.sort((a, b) => a.fact.page - b.fact.page || a.fact.line - b.fact.line)
  if (timeline && changed && !pdf) rows.sort((a, b) => {
    const order = ['issue', 'update', 'previous', 'revised']
    return order.indexOf(a.fact.field) - order.indexOf(b.fact.field)
  })
  function choose(i: number) {
    setSelected(i)
    setPage(facts[i]?.page ?? 0)
  }
  useEffect(() => {
    const panel = source.current
    const mark = panel?.querySelector('mark')
    if (!panel) return
    panel.scrollTop = mark ? mark.getBoundingClientRect().top - panel.getBoundingClientRect().top
      + panel.scrollTop - panel.clientHeight * .4 : 0
  }, [page, selected, scanView, lang])
  // A plot can be selected from outside the scrolling list, including on phones.
  const factList = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const list = factList.current
    if (!list || !pdf) return
    const row = list.querySelector('.fact[aria-pressed=true]')
    if (!row) return
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top
    const bottom = top + row.clientHeight
    if (top < 0 || bottom > list.clientHeight) list.scrollTop += top - list.clientHeight * .33
  }, [pdf, selected, page, timeline])
  function addLabel() {
    const quote = pages[page]?.[lineIndex]
    if (!quote) return
    const next = facts.filter(f => f.page !== page || f.line !== lineIndex)
    setSelected(next.length)
    setFacts([...next, { field: label, quote, page, line: lineIndex, manual: true }])
    setTimeline(false)
    assign.current?.close()
  }
  function addSuggestions(incoming: Fact[]) {
    setFacts(previous => mergeSuggestions(previous, incoming))
  }
  function display(f: Fact) {
    if (notice.demo && lang === 'te') return demoTelugu(f.quote)
    return f.display?.[lang] ?? f.quote
  }
  function paper() {
    if (pdf) return <article className="sheet extracted" lang="und">
      {!pages[page]?.length && <p lang={lang}>{t.blank}</p>}
      {pages[page]?.map((line, i) => <button key={i}
        className={(scan?.[i]?.confidence ?? 100) < 75 ? 'uncertain' : undefined} onClick={() => {
        setLineIndex(i)
        setLabel(facts.find(f => f.line === i && f.page === page)?.field ?? missing[0] ?? 'otherDate')
        assign.current?.showModal()
      }}>{(scan?.[i]?.confidence ?? 100) < 75 && <span className="sr">{t.uncertain} </span>}{active?.page === page && active.line === i ? highlight(line, active.quote)
        : active?.page === page && active.line < i && i <= (active.through ?? -1) ? <mark>{line}</mark> : line}</button>)}
    </article>
    return <article lang="en" className="sheet specimen">
      {pages[page]?.map((line, i) => <p key={i}>
        {active?.page === page && active.line === i ? highlight(line, active.quote) : line}
      </p>)}
    </article>
  }
  function pagination() {
    return <div className="pagination">
      {pages.length > 1 && <button className="square" disabled={page === 0} aria-label={t.previous}
        onClick={() => setPage(page - 1)}><ChevronLeft size={18} /></button>}
      <span>{t.page} {page + 1} / {pages.length}</span>
      {pages.length > 1 && <button className="square" disabled={page === pages.length - 1} aria-label={t.next}
        onClick={() => setPage(page + 1)}><ChevronRight size={18} /></button>}
    </div>
  }
  return <div className={'reader-grid' + (pdf ? ' private' : '') + (notice.demo ? ' demo' : '')}>
    {notice.ocrFailed ? <p role="alert" className="warn partial">{t.errors.ocr}</p> :
      pdf && pages.some(lines => !lines.length) && <p role="alert" className="warn partial">{t.partial}</p>}
    <Brief notice={notice} lang={lang} facts={facts} active={active?.page === page ? active : undefined}
      select={fact => { setTimeline(false); choose(facts.indexOf(fact)) }}/>
    {!!scanCount && <div className="scan-overview">
      <div className="summary-line"><span><CheckCircle size={16}/>{t.scannedPages} · {scanCount} / {pages.length}</span>
        <span>{isCaveat ? t.caveatHint : t.scanHint}</span></div>
      {plots.length > 0 && <section className="plots" aria-label={t.plotTitle}>
        <strong>{t.plotTitle}</strong>
        <div>{plots.map((fact,i) => <button key={i} aria-pressed={active === fact && page === fact.page}
          onClick={() => { setTimeline(false); choose(facts.indexOf(fact)) }}>
          <span>{fact.plot!.id}</span><span>{fact.plot!.area} {t.plotUnit}</span>
          <span className="area-bar"><span style={{width: (fact.plot!.area / maxArea * 100) + '%'}}/></span>
        </button>)}</div>
      </section>}
    </div>}
    <div className="facts">
      <div className="switches">
        <button aria-pressed={!timeline} onClick={() => setTimeline(false)}>
          <TextSearch size={19} />{t.details}</button>
        <button aria-pressed={timeline} onClick={() => {
          setTimeline(true)
          if (!active || !dateFields.has(active.field)) choose(facts.findIndex(f => dateFields.has(f.field)))
        }}><CalendarClock size={18} />{t.dates}</button>
      </div>
      <div ref={factList} className="fact-body">
        {pdf ? <p className="hint">{timeline ? chronological ? t.scanDates : t.pdfDates : notice.demo ? t.demoCredit : scanCount ? t.detailHint : t.pdfHint}</p> : <p className={review || changed ? 'warn' : 'hint'}>
          {review ? t.unclear : changed ? t.conflict : timeline ? t.dateHint : t.detailHint}
        </p>}
        {pdf && !timeline && <AssistantPanel key={batch ? 'scan' : page} batch={batch} lang={lang} page={page}
          demo={notice.demo} count={facts.filter(f => f.ai && (batch || f.page === page)).length}
          lines={pages[page] ?? []} add={addSuggestions}/>}
        <div className={timeline ? 'events' : ''}>
          {!rows.length && <p className="hint">{timeline ? t.none : t.noFields}</p>}
          {rows.map(({ fact, i }) => {
            const Icon = icons[fact.field]
            const focused = selected === i && page === fact.page
            return <button key={i} className="fact" aria-pressed={focused}
              onClick={() => choose(i)}>
              <span className="field-icon"><Icon size={19} /></span>
              <span className="value">
                <span>{t.labels[fact.field]}{pdf && ' · ' + t.page + ' ' + (fact.page + 1)}{fact.manual && ' · ' + t.manual}{fact.ai && <span className="ai-tag">{t.aiTag}</span>}</span>
                <strong>{display(fact)}</strong>
                {focused && <span className="inline-quote" lang="und">“{fact.through !== undefined
                  ? pages[page]?.slice(fact.line, fact.through + 1).join(' ') : fact.quote}”</span>}
              </span>
              <ChevronRight size={17} className="pointer" />
            </button>
          })}
        </div>
        {pdf && !timeline && facts.some(f => f.ai) && <button className="clear" onClick={() => {
          setFacts(facts.filter(f => !f.ai))
          setSelected(-1)
        }}>{t.removeAI}</button>}
        {pdf && !timeline && !notice.demo && !scanCount && missing.length > 0 && <details className="missing">
          <summary>{t.missing}<ChevronDown size={16}/></summary>
          <p>{missing.map(field => t.labels[field]).join(', ')}</p>
        </details>}
      </div>
    </div>
    <div className="document">
      <div className="tools">
        <h3><FileText size={18} />{scan ? t.scan : pdf ? t.extracted : t.original}</h3>
        {pagination()}
        <button className="square" aria-label={t.expand} title={t.expand}
          onClick={() => { setRenderPage(!!scan && scanView); modal.current?.showModal() }}><Maximize2 size={17} /></button>
      </div>
      {scan && <div className="ocr-bar">
        <div><button aria-pressed={!scanView} onClick={() => setScanView(false)}>{t.scanText}</button>
          <button aria-pressed={scanView} onClick={() => setScanView(true)}>{t.original}</button></div>
        <p>{t.ocrReview}</p>
      </div>}
      {pdf && <div className="label-row">{notice.demo ?
        <a href="./fictional-summons.pdf" download>{t.demoFile}</a> : <span>{scan && scanView ? t.detailHint : t.addLine}</span>}
        <button onClick={() => { setRenderPage(true); modal.current?.showModal() }}>{t.viewPage}</button>
      </div>}
      <div ref={source} className="paper-area" role="region" aria-label={pdf && !(scan && scanView) ? t.extracted : t.original} tabIndex={0}>
        {pdf && scan && scanView ? <SourcePage key={page} pdf={pdf} page={page} region={region}
          label={t.page + ' ' + (page + 1)} failure={t.renderError}/> : paper()}
      </div>
      <div className="sr" aria-live="polite">
        {t.page} {page + 1} {active?.page === page && active.quote}
      </div>
    </div>
    <p className="footnote"><Info size={16}/>{pdf ? t.pdfNote : t.sampleNote}</p>
    {pdf && <dialog ref={assign} className="assign" aria-label={t.addLabel}>
      <h3>{t.addLabel}</h3>
      <blockquote dir="auto">{pages[page]?.[lineIndex]}</blockquote>
      <label>{t.labelName}
        <select value={label} onChange={e => setLabel(e.target.value as Field)}>
          {template.map(key => <option key={key} value={key}>{t.labels[key]}</option>)}
        </select>
      </label>
      <div className="actions">
        <button className="primary btn" onClick={addLabel}>{t.save}</button>
        {facts.some(f => f.page === page && f.line === lineIndex) &&
          <button className="btn" onClick={() => {
            setFacts(facts.filter(f => f.page !== page || f.line !== lineIndex))
            setSelected(-1)
            assign.current?.close()
          }}>{t.remove}</button>}
        <button className="btn" onClick={() => assign.current?.close()}>{t.cancel}</button>
      </div>
    </dialog>}
    <dialog className="enlarged" ref={modal} onClose={() => { setRenderPage(false); setZoom(1) }} aria-label={t.original}>
      <div className="tools">
        {pagination()}
        <button className="square" aria-label={t.smaller} disabled={zoom <= 0.8}
          onClick={() => setZoom(zoom - .2)}><Minus size={18}/></button>
        <button className="square" aria-label={t.larger} disabled={zoom >= 1.8}
          onClick={() => setZoom(zoom + .2)}><Plus size={18}/></button>
        <button className="square" aria-label={t.close} onClick={() => modal.current?.close()}><X size={20}/></button>
      </div>
      <div className="paper-area" key={page} tabIndex={0} style={{ fontSize: 20 * zoom }}>
        {pdf && renderPage ? <div style={{ width: zoom * 100 + '%' }}>
          <SourcePage pdf={pdf} page={page} region={region} failure={t.renderError} label={t.page + ' ' + (page + 1)}/>
        </div> : paper()}
      </div>
    </dialog>
  </div>
}
