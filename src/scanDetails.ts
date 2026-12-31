import type { Field } from './copy'
import { dateFields, type Fact } from './notices'

// Keep display text separate from the original quote used for highlighting.
const words = (en: string, te: string) => ({ en, te })
const months = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్',
  'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్']
const english = ['January','February','March','April','May','June','July','August','September','October','November','December']
const datePattern = /\b(\d{1,2})(?:st|nd|rd|th)?(?:[-./]|\s+)(\d{1,2}|[A-Za-z]{3,9})(?:[-./]|,?\s+)(\d{4})\b/gi

function parsedDate(match: RegExpMatchArray) {
  const day = Number(match[1]), year = Number(match[3]), token = match[2]!.toLowerCase()
  const month = Number(token) || english.findIndex(m => m.toLowerCase().startsWith(token)) + 1
  const date = new Date(Date.UTC(year, month - 1, day))
  if (month < 1 || month > 12 || !day || date.getUTCMonth() + 1 !== month) return
  return { key: date.getTime(), display: words(day + ' ' + english[month-1] + ' ' + year,
    day + ' ' + months[month-1] + ' ' + year) }
}

const teluguLabels: [Field, RegExp][] = [
  ['hearing', /^(?:తదుపరి )?విచారణ తేదీ\s*[:–-]?\s*(.+)/],
  ['issue', /^(?:జారీ తేదీ|నోటీసు తేదీ)\s*[:–-]?\s*(.+)/],
  ['court', /^(?:న్యాయస్థానం|కోర్టు పేరు)\s*[:–-]\s*(.+)/],
  ['case', /^కేసు (?:సంఖ్య|నం\.?)\s*[:–-]?\s*(.+)/],
  ['parties', /^(?:పిటిషనర్|ప్రతివాది)\s*[:–-]\s*(.+)/],
]
const priority: Field[] = ['type','provision','filed','hearing','deadline','court','seat','caveator','respondent','case',
  'parties','recipient','room','time','instruction','issue','plot','agreement','sale','otherDate']

export function scanDetails(pages: string[][], printed: Fact[]) {
  const facts: Fact[] = []
  const dates = new Map<number, Fact>()
  const seen = new Set<string>()
  const caveat = pages.some(lines => lines.some(s => /^caveat\s+(?:no\b|petition)/i.test(s)))
  const add = (fact: Fact) => {
    let value = (fact.display?.en ?? fact.quote).toLowerCase()
    if (fact.field === 'court') value = value.replace(/^hon['’]?ble\s+/, '').replace(/\bprl\.? /, 'principal ').replace(/judge court$/, 'judge')
    if (fact.field === 'seat' && facts.some(f => f.field === 'seat' &&
      f.quote.toLowerCase().startsWith(value.replace(/,$/, '') + ','))) return
    const key = fact.field + ':' + value
    if (seen.has(key)) return
    seen.add(key)
    facts.push(fact)
  }

  for (const [page, lines] of pages.entries()) for (const [line, text] of lines.entries()) {
    if (text.length > 480) continue
    const ref = { page, line }
    const offer = (field: Field, quote: string, display?: Fact['display']) => {
      if (quote) add({ ...ref, field, quote, display })
    }
    let exact = printed.find(f => f.page === page && f.line === line)
    for (const [field, pattern] of teluguLabels) {
      const quote = pattern.exec(text)?.[1]?.trim()
      if (quote) exact = { ...ref, field, quote }
    }
    // Body text such as “notice to me” is not a document heading.
    if (exact && !dateFields.has(exact.field) && exact.field !== 'court' &&
        (exact.field !== 'type' || !caveat || /^notice type/i.test(text))) add(exact)
    if (exact?.field === 'court' || /^(?:prl\.?\s+)?district judge\b/i.test(text)) {
      const quote = exact?.quote ?? text
      if (/district judge/i.test(quote)) {
        const principal = /\b(?:prl|principal)\b/i.test(quote)
        offer('court', quote, words(quote, principal ? 'ప్రధాన జిల్లా న్యాయమూర్తి' : 'జిల్లా న్యాయమూర్తి'))
      } else if (!/^(?:the )?hon['’]?ble$/i.test(quote)) offer('court',quote)
    }
    if (/^at\s*:\s*\S/i.test(text) && line < 7) offer('seat', text.replace(/^at\s*:\s*/i, ''))
    if (/^caveat\s+(?:no\b|petition)/i.test(text)) {
      const blank = /^caveat\s+no[.\s:_-]+of\s+\d{4}\b/i.test(text)
      if (!facts.some(f => f.field === 'type' && /^caveat/i.test(f.quote))) offer('type', text, blank
        ? words('Caveat · Number not visible', 'కేవియట్ · నంబర్ కనిపించలేదు')
        : words('Caveat', 'కేవియట్'))
      const number = /^caveat\s+no[.\s:_-]+(\d+\b.*)/i.exec(text)?.[1]
      if (number) offer('case', number)
    }
    const provision = /\bsection\s+\d{1,3}(?:\s*-\s*[a-z]\b|[a-z]\b)?/i.exec(text)?.[0]
    if (provision && /petition filed under|^section\b/i.test(text)) {
      offer('provision', provision, words(provision, provision.replace(/section/i, 'సెక్షన్')))
    }
    if (caveat && line < 25) {
      const between = lines.slice(0,line).findIndex(s => /^between\b/i.test(s))
      if (between !== -1 && line === between + 1 && !facts.some(f => f.field === 'caveator')) {
        const name = text.split(/,|\.{2,}/)[0]!.trim()
        if (/^[a-z][a-z .'-]{3,55}$/i.test(name)) offer('caveator', name)
      }
      const person = /^(\d{1,2})\s*[.)]+\s*((?:sri|smt|mr|ms|mrs)\.?\s+[a-z][a-z .'’-]+),?$/i.exec(text)
      if (between !== -1 && person && person[2]) offer('respondent',text,
        words(person[1] + ' · ' + person[2], person[1] + ' · ' + person[2]))
    }

    // Require the area and units near one plot number. Do not split combined areas.
    const plot = /\bplot\s*no[.:\s-]*(\d+[a-z]?)\b/i.exec(text)
    if (plot) {
      const after = text.slice(plot.index + plot[0].length)
      const nearby = [after, ...lines.slice(line+1,line+3)].join(' ')
      const area = /\b(\d{1,5}(?:\.\d+)?)\s*(?:sq\.?\s*(?:yards?|yds?)|square yards?)\b/i.exec(nearby)
      const context = nearby.slice(0, area?.index)
      if (area && area.index < 145 && !/^\s*(?:,\s*(?:\d|&|and\b)|&|and\b|to\s+\d|-\s*\d)|\bplot\b/i.test(context)
          && /\b(?:area|admeasuring|measuring)\b/i.test(context)) {
        const id = plot[1]!, value = area[1]!
        const end = area.index + area[0].length
        const through = end <= after.length ? line : end <= after.length + 1 + (lines[line+1]?.length ?? 0) ? line+1 : line+2
        add({ ...ref, field: 'plot', quote: text, through: Math.min(through,lines.length-1),
          plot: { id, area: Number(value) }, display: words('Plot ' + id + ' · ' + value + ' sq yd',
            'ప్లాట్ ' + id + ' · ' + value + ' చ. గజాలు') })
      }
    }

    let foundDate = false
    for (const match of text.matchAll(datePattern)) {
      const parsed = parsedDate(match)
      if (!parsed) continue
      foundDate = true
      const preceding = [...lines.slice(Math.max(0,line-3),line),text.slice(0,match.index)].join(' ').slice(-170)
      const field: Field = /filed\s+on\s*[:.-]?\s*$/i.test(preceding) ? 'filed'
        : exact && dateFields.has(exact.field) && exact.field !== 'otherDate' ? exact.field
        : /sale deeds?|power of attorney/i.test(preceding) ? 'sale'
        : /agreement of sale/i.test(preceding) || /agreement of sale/i.test(lines[line+1] ?? '') ? 'agreement' : 'otherDate'
      const current = dates.get(parsed.key)
      const item = { ...ref, field, quote: match[0], stamp: parsed.key, display: parsed.display }
      // Collapse repeated mentions of a date without discarding distinct printed events.
      if (field === 'hearing' || field === 'deadline' || field === 'issue') {
        add({ ...item, quote: exact!.quote, display: exact!.quote === match[0] ? parsed.display : undefined })
      } else if (!current || field === 'filed' || current.field === 'otherDate') dates.set(parsed.key, item)
      else if (field !== 'otherDate' && current.field !== field && current.field !== 'filed') add(item)
    }
    if (!foundDate && exact && dateFields.has(exact.field)) add(exact)
  }
  dates.forEach(add)
  const order = (f: Fact) => priority.includes(f.field) ? priority.indexOf(f.field) : priority.length
  return facts.sort((a,b) => order(a) - order(b)).slice(0,100)
}
