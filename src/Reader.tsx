import { useEffect, useRef, useState } from 'react'
import {
  CalendarDays, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, CircleAlert,
  Clock3, FileText, Hash, Info, Landmark, ListChecks, MapPin, Maximize2, Minus,
  Plus, TextSearch, UserRound, X,
} from 'lucide-react'
import { copy, type Language } from './copy'
import { dateFields, type Fact, type Notice } from './notices'

const icons = {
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

export function Reader({ lang, notice }: { lang: Language, notice: Notice }) {
  const t = copy[lang]
  const [timeline, setTimeline] = useState(false)
  const [selected, setSelected] = useState(0)
  const [zoom, setZoom] = useState(1)
  const modal = useRef<HTMLDialogElement>(null)
  const source = useRef<HTMLDivElement>(null)
  const { pages, facts } = notice
  const active = facts[selected]
  const [page, setPage] = useState(active?.page ?? 0)
  const changed = facts.some(f => f.field === 'revised')
  const review = facts.some(f => f.field === 'unclear')
  const rows = facts.map((fact, i) => ({ fact, i })).filter(({ fact }) =>
    !timeline || dateFields.has(fact.field))
  if (timeline && changed) rows.sort((a, b) => {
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
  }, [page, selected])
  function display(f: Fact) {
    return f.display?.[lang] ?? f.quote
  }
  function paper() {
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
  return <div className="reader-grid">
    <div className="facts">
      <div className="switches">
        <button aria-pressed={!timeline} onClick={() => setTimeline(false)}>
          <TextSearch size={19} />{t.details}</button>
        <button aria-pressed={timeline} onClick={() => {
          setTimeline(true)
          if (!active || !dateFields.has(active.field)) choose(facts.findIndex(f => dateFields.has(f.field)))
        }}><CalendarClock size={18} />{t.dates}</button>
      </div>
      <div className="fact-body">
        <p className={review || changed ? 'warn' : 'hint'}>
          {review ? t.unclear : changed ? t.conflict : timeline ? t.dateHint : t.detailHint}
        </p>
        <div className={timeline ? 'events' : ''}>
          {!rows.length && <p className="hint">{t.none}</p>}
          {rows.map(({ fact, i }) => {
            const Icon = icons[fact.field]
            const focused = selected === i && page === fact.page
            return <button key={i} className="fact" aria-pressed={focused}
              onClick={() => choose(i)}>
              <span className="field-icon"><Icon size={19} /></span>
              <span className="value">
                <span>{t.labels[fact.field]}</span>
                <strong>{display(fact)}</strong>
                {focused && <span className="inline-quote" lang="en">“{fact.quote}”</span>}
              </span>
              <ChevronRight size={17} className="pointer" />
            </button>
          })}
        </div>
      </div>
    </div>
    <div className="document">
      <div className="tools">
        <h3><FileText size={18} />{t.original}</h3>
        {pagination()}
        <button className="square" aria-label={t.expand} title={t.expand}
          onClick={() => modal.current?.showModal()}><Maximize2 size={17} /></button>
      </div>
      <div ref={source} className="paper-area" role="region" aria-label={t.original} tabIndex={0}>{paper()}</div>
      <div className="sr" aria-live="polite">
        {t.page} {page + 1} {active?.page === page && active.quote}
      </div>
    </div>
    <p className="footnote"><Info size={16}/>{t.sampleNote}</p>
    <dialog className="enlarged" ref={modal} aria-label={t.original}>
      <div className="tools">
        {pagination()}
        <button className="square" aria-label={t.smaller} disabled={zoom <= 0.8}
          onClick={() => setZoom(zoom - .2)}><Minus size={18}/></button>
        <button className="square" aria-label={t.larger} disabled={zoom >= 1.8}
          onClick={() => setZoom(zoom + .2)}><Plus size={18}/></button>
        <button className="square" aria-label={t.close} onClick={() => modal.current?.close()}><X size={20}/></button>
      </div>
      <div className="paper-area" tabIndex={0} style={{ fontSize: 20 * zoom }}>{paper()}</div>
    </dialog>
  </div>
}
