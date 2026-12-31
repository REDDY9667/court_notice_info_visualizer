import { BookOpenText, ChevronDown, ScanLine } from 'lucide-react'
import { useState } from 'react'
import { copy, type Language } from './copy'
import type { Fact, Notice } from './notices'
import { summarise } from './summary'

export function Brief({ notice, lang, facts, active, select }: {
  notice: Notice, lang: Language, facts: Fact[], active: Fact | undefined, select: (fact: Fact) => void
}) {
  const t = copy[lang]
  const [open, setOpen] = useState(true)
  const [shown, show] = useState<Fact>()
  const lines = summarise(facts, notice, lang)
  return <section className="brief" aria-labelledby="brief-title">
    <h3><button id="brief-title" aria-expanded={open} aria-controls="summary-lines" onClick={() => setOpen(!open)}>
      <BookOpenText size={21}/>{t.brief}<ChevronDown size={17}/>
    </button></h3>
    <div id="summary-lines" hidden={!open}>
      {lines.map(({text,source}, i) => {
        const expanded = !!source && shown === source && source === active
        return <div key={i} className="sentence">
          <p>{text}{source && <button aria-expanded={expanded}
            aria-label={t.checkSource + ' ' + (i + 1) + ' · ' + t.page + ' ' + (source.page + 1)}
            onClick={() => { show(expanded ? undefined : source); select(source) }}>
            <ScanLine size={15}/>{source.ai && 'AI · '}{source.manual && t.manual + ' · '}{t.page} {source.page + 1}
          </button>}</p>
          {expanded && <blockquote lang="und" dir="auto">{notice.pages[source.page]?.[source.line]}</blockquote>}
        </div>
      })}
    </div>
  </section>
}
