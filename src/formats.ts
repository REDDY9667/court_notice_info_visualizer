import type { Field, Language } from './copy'
import { dateValue } from './dates'
import type { Fact } from './notices'

type Words = Record<Language, string>
const words = (en: string, te: string) => ({ en, te })
type Format = { heading: RegExp, name: Words, meaning: Words }

// Match the whole heading. A reference to another notice in a paragraph is not a heading.
const formats: Format[] = [
  {
    heading: /^(?:show[ -]cause notice|notice to show cause|కారణం చూపు నోటీసు|షోకాజ్ నోటీసు)$/i,
    name: words('Show-cause notice', 'కారణం చూపు నోటీసు'),
    meaning: words('The notice asks for an explanation before a decision is made.',
      'నిర్ణయం తీసుకునే ముందు వివరణ ఇవ్వాలని ఈ నోటీసు కోరుతోంది.'),
  },
  {
    heading: /^(?:summons (?:to (?:a )?witness|for (?:the )?attendance of (?:a )?witness)|witness summons|సాక్షికి సమన్లు|సాక్షి సమన్లు)$/i,
    name: words('Witness summons', 'సాక్షికి సమన్లు'),
    meaning: words('The person named as a witness is asked to attend court.',
      'సాక్షిగా పేరు ఉన్న వ్యక్తిని కోర్టుకు హాజరు కావాలని కోరారు.'),
  },
  {
    heading: /^(?:summons (?:to produce|for (?:the )?production of) (?:a )?(?:documents?|records?)|పత్రాలు సమర్పించడానికి సమన్లు)$/i,
    name: words('Summons to produce documents', 'పత్రాలు సమర్పించడానికి సమన్లు'),
    meaning: words('The court asks for the documents listed in this summons.',
      'ఈ సమన్లలో పేర్కొన్న పత్రాలను సమర్పించాలని కోర్టు కోరింది.'),
  },
  {
    heading: /^(?:(?:notice (?:of|for)|invitation to) mediation(?: session)?|mediation notice|మధ్యవర్తిత్వ నోటీసు|మధ్యవర్తిత్వానికి నోటీసు)$/i,
    name: words('Mediation notice', 'మధ్యవర్తిత్వ నోటీసు'),
    meaning: words('This notice concerns a meeting with a mediator to discuss a possible agreement.',
      'సమస్యను పరిష్కరించుకునే అవకాశాలపై మధ్యవర్తితో చర్చించేందుకు ఈ నోటీసు ఇచ్చారు.'),
  },
  {
    heading: /^(?:(?:notice (?:for|of) )?(?:national |mega )?lok adalat(?: notice)?|(?:జాతీయ )?లోక్ అదాలత్ నోటీసు)$/i,
    name: words('Lok Adalat notice', 'లోక్ అదాలత్ నోటీసు'),
    meaning: words('This notice concerns a Lok Adalat session to discuss a possible settlement.',
      'రాజీకి అవకాశం ఉందో లేదో చర్చించే లోక్ అదాలత్ సమావేశం గురించి ఈ నోటీసు ఇచ్చారు.'),
  },
  {
    heading: /^(?:(?:notice of )?(?:adjournment|rescheduling)|(?:adjournment|rescheduled hearing) notice|వాయిదా నోటీసు)$/i,
    name: words('Hearing change', 'విచారణ తేదీ మార్పు'),
    meaning: words('This notice concerns a change to the hearing date.',
      'ఈ నోటీసు విచారణ తేదీలో మార్పు గురించి చెబుతోంది.'),
  },
  {
    heading: /^(?:caveat(?: petition)?(?: no\b.*)?|కేవియట్(?: పిటిషన్)?)$/i,
    name: words('Caveat', 'కేవియట్'),
    meaning: words('The person filing this caveat asks for advance notice.',
      'కేవియట్ దాఖలు చేసిన వ్యక్తి ముందుగా నోటీసు ఇవ్వాలని కోరారు.'),
  },
  {
    heading: /^summons to appear$/i,
    name: words('Summons to appear', 'హాజరు కావడానికి సమన్లు'),
    meaning: words('This summons asks the person named to appear in court.',
      'సమన్లలో పేరు ఉన్న వ్యక్తిని కోర్టుకు హాజరు కావాలని కోరారు.'),
  },
  {
    heading: /^(?:(?:civil )?summons(?: to (?:the )?(?:defendant|appear)| for (?:personal )?appearance)?|సివిల్ సమన్లు|ప్రతివాదికి సమన్లు)$/i,
    name: words('Summons', 'సమన్లు'),
    meaning: words('This is a summons. Check who is named and what the court asks them to do.',
      'ఇవి కోర్టు సమన్లు. ఎవరి పేరు ఉందో, వారిని ఏం చేయమన్నారో చూడండి.'),
  },
  {
    heading: /^(?:hearing notice|notice of (?:a )?hearing|విచారణ నోటీసు)$/i,
    name: words('Hearing notice', 'విచారణ నోటీసు'),
    meaning: words('This notice is about a court hearing.', 'ఈ నోటీసు కోర్టు విచారణ గురించి చెబుతోంది.'),
  },
]

export function formatFor(text: string) {
  const value = text.trim().replace(/[\u200b-\u200d]/g, '').replace(/\s+/g, ' ').replace(/[.:]$/, '')
  return formats.find(f => f.heading.test(value))
}

const dates: [Field, RegExp][] = [
  ['appearance', /^(?:date of appearance|appearance date|appear (?:before this court )?on|you are (?:hereby )?(?:summoned|required|directed) to appear (?:before this court )?on|హాజరు తేదీ|హాజరు కావలసిన తేదీ)/i],
  ['meeting', /^(?:(?:mediation|lok adalat|session|meeting) date|date of (?:mediation|lok adalat|session)|(?:mediation|lok adalat|session) on|మధ్యవర్తిత్వ తేదీ|సమావేశ తేదీ|లోక్ అదాలత్ తేదీ)/i],
  ['due', /^(?:reply by|response due|(?:submit|file) (?:your |a )?(?:written )?(?:reply|response|explanation) (?:on or before|by)|జవాబు ఇవ్వాల్సిన తేదీ|సమాధానం ఇవ్వాల్సిన తేదీ)/i],
  ['previous', /^(?:(?:original|previous|old) hearing date|గత విచారణ తేదీ|పాత విచారణ తేదీ)/i],
  ['revised', /^(?:(?:new|revised|rescheduled|next revised) hearing date|(?:the )?hearing (?:is |has been )?(?:adjourned|rescheduled|moved) to|తదుపరి సవరించిన తేదీ|కొత్త విచారణ తేదీ)/i],
  ['hearing', /^(?:next date of hearing|తదుపరి విచారణ తేదీ|విచారణ తేదీ)/i],
]

function period(text: string) {
  const m = /^(?:(?:please )?(?:submit|file|send) (?:your |a )?(?:written )?(?:reply|response|explanation)|reply|respond|show cause|response period:?)\s+(within ([1-9]\d{0,2}) days?(?: (?:of|from) (receipt|service)(?: of (?:this |the )?notice)?)?)\.?$/i.exec(text)
  if (!m) return
  const from = !m[3] ? '' : m[3].toLowerCase() === 'receipt' ? 'నోటీసు అందినప్పటి నుంచి ' : 'నోటీసు అందజేసినప్పటి నుంచి '
  return { quote: m[1]!, display: words(m[1]!, from + m[2] + ' రోజుల్లో') }
}

export function extraDetail(text: string): Pick<Fact,'field'|'quote'|'display'|'stamp'> | undefined {
  if (text.length > 320) return
  const format = formatFor(text)
  if (format) return { field: 'type', quote: text, display: format.name }
  if (/^(?:O\.?\s*S|C\.?\s*C|Crl\.?\s*M\.?\s*P|W\.?\s*P|M\.?\s*V\.?\s*O\.?\s*P|F\.?\s*C\.?\s*O\.?\s*P)\.?\s*(?:No\.?\s*)?\d+\s*(?:\/|of)\s*\d{4}$/i.test(text)) {
    return { field: 'case', quote: text }
  }
  const reply = period(text)
  if (reply) return { field:'period', ...reply }
  for (const [field, rule] of dates) {
    const prefix = rule.exec(text)
    if (!prefix) continue
    const rest = text.slice(prefix[0].length)
    if (!/^[\s:–-]/.test(rest)) continue
    const quote = rest.replace(/^[\s:–-]+/, '')
    const value = dateValue(quote)
    if (value) return { field, quote, ...value }
  }
}

// Enrich explicit labels without losing an OCR quote or exposing a second copy as an untyped date.
export function withFormats(pages: string[][], base: Fact[]) {
  const result = [...base]
  const used = new Set<string>()
  for (const [page, rows] of pages.entries()) for (const [line, text] of rows.entries()) {
    const detail = extraDetail(text)
    if (!detail) continue
    const key = detail.field + ':' + (detail.display?.en ?? detail.quote)
    const index = result.findIndex(f => f.page === page && f.line === line)
    if (index === -1 && result.length >= 120) continue
    if (detail.field === 'type' && /^caveat/i.test(text) && result.some(f => f.field === 'type' && /^caveat/i.test(f.quote))) continue
    if (index !== -1) {
      const old = result[index]!
      if (old.field === 'type' && old.display) continue
      if (old.field === 'type' && detail.field === 'type' && old.quote !== detail.quote) continue
      result.splice(index, 1)
    }
    if (used.has(key)) continue
    used.add(key)
    result.splice(index === -1 ? result.length : index, 0, {page,line,...detail})
  }
  return result.sort((a,b) => Number(b.field === 'type') - Number(a.field === 'type'))
}
