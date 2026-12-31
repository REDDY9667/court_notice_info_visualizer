import type { Field, Language } from './copy'
import { dateValue } from './dates'
import { formatFor } from './formats'
import type { Fact, Notice } from './notices'

type Sentence = { text: string, source?: Fact }
type Pair = [string, string]

const eventPhrases: Partial<Record<Field, Pair>> = {
  hearing: ['The hearing date shown is ….', 'విచారణ తేదీగా … అని ఉంది.'],
  appearance: ['The notice asks for attendance on ….', 'హాజరు కావాల్సిన తేదీగా … అని ఉంది.'],
  meeting: ['The session date shown is ….', 'సమావేశ తేదీగా … అని ఉంది.'],
  revised: ['The new hearing date shown is ….', 'కొత్త విచారణ తేదీగా … అని ఉంది.'],
  due: ['The notice asks for a reply by ….', '… లోగా జవాబు ఇవ్వాలని నోటీసులో ఉంది.'],
  period: ['The notice asks for a reply ….', '… జవాబు ఇవ్వాలని నోటీసులో ఉంది.'],
  filed: ['The printed filing date is ….', 'దాఖలు తేదీగా … అని ముద్రించారు.'],
}

// Keep each paraphrase tied to a single supported request. Never complete an arbitrary sentence.
function instruction(text: string): Pair | undefined {
  if (/\b(?:no|not|never|without|unless|if|may|should|except|cancelled|waived|exempt|needn't|don't)\b/i.test(text)) return
  const lead = /^(?:(?:please|kindly)\s+|you (?:must|are (?:hereby )?(?:asked|required|directed|requested) to)\s+)?/i
  const body = text.replace(lead, '').replace(/\.$/, '')
  if (/^(?:file|send|submit|provide) (?:a |your )?written explanation for the delay$/i.test(body)) {
    return ['It asks for the reason for the delay in writing.', 'ఆలస్యానికి కారణాన్ని రాతపూర్వకంగా తెలియజేయాలని కోరారు.']
  }
  if (/^(?:file|send|submit|provide) (?:a |your )?(?:written )?explanation\b/i.test(body)) {
    return ['The notice asks for an explanation.', 'వివరణ ఇవ్వాలని నోటీసులో ఉంది.']
  }
  if (/^(?:file|submit|send|provide) (?:a |your )?written (?:reply|statement|response|objections?)\b/i.test(body)) {
    return ['The notice asks for a written response.', 'రాతపూర్వకంగా జవాబు ఇవ్వాలని కోరారు.']
  }
  if (/^(?:bring|carry) a copy of (?:this|the) notice$/i.test(body)) {
    return ['It asks the recipient to bring a copy of the notice.', 'నోటీసు అందుకున్న వ్యక్తిని దాని ప్రతి తీసుకురావాలని కోరారు.']
  }
  if (/^(?:bring|carry) a copy of (?:your |the )?written (?:response|reply|statement)$/i.test(body)) {
    return ['It asks the recipient to bring a copy of their written reply.', 'రాతపూర్వక జవాబు ప్రతిని తీసుకురావాలని కోరారు.']
  }
  if (/^(?:produce|present|bring|submit) (?:the |all )?(?:original )?(?:documents|records|registers)\b/i.test(body)) {
    return ['The notice asks for records. Check the list in the original.', 'పత్రాలు సమర్పించాలని కోరారు. ఏ పత్రాలో అసలు నోటీసులో చూడండి.']
  }
  if (/^(?:attend|appear)(?: in court)? (?:as a witness|to give evidence)\b/i.test(body)) {
    return ['The notice asks the witness to attend.', 'సాక్షిని హాజరు కావాలని కోరారు.']
  }
  if (/^(?:attend|join) (?:the |a )?mediation (?:meeting|session)\b/i.test(body)) {
    return ['The notice asks the recipient to attend mediation.', 'మధ్యవర్తిత్వ సమావేశానికి హాజరు కావాలని కోరారు.']
  }
}

export function summarise(facts: Fact[], notice: Notice, lang: Language): Sentence[] {
  const rows: Sentence[] = []
  const say = (en: string, te: string) => lang === 'en' ? en : te
  const matches = (field: Field) => facts.filter(f => f.field === field)
  const uncertain = (f: Fact) => (notice.scans?.[f.page]?.[f.line]?.confidence ?? 100) < 75
  const put = (text: string, source?: Fact) => rows.push({text, source})
  const headings = matches('type').filter(f => formatFor(f.quote))
  const heading = headings[0]
  const meaning = heading && formatFor(heading.quote)
  if (new Set(headings.map(f => formatFor(f.quote))).size > 1 || new Set(matches('case').map(f => f.quote)).size > 1) {
    put(say('Several notices or case numbers may be present. Check each page separately.',
      'ఒకటి కంటే ఎక్కువ నోటీసులు లేదా కేసు నంబర్లు ఉండవచ్చు. ప్రతి పేజీని విడిగా చూడండి.'))
    return rows
  }
  if (heading && meaning && !uncertain(heading)) put(meaning.meaning[lang], heading)

  const action = facts.find(f => f.field === 'instruction' && !uncertain(f) && instruction(f.quote))
  if (action) put(say(...instruction(action.quote)!), action)
  const request = matches('request').find(f => f.ai && f.display && !uncertain(f))
  if (request && !/^caveat/i.test(heading?.quote ?? '')) {
    put(say('The document asks for advance notice.', 'ముందుగా నోటీసు ఇవ్వాలని పత్రంలో కోరారు.'), request)
  }

  const schedule = facts.filter(f => ['hearing','appearance','meeting','revised','unclear'].includes(f.field))
  const replies = facts.filter(f => ['due','deadline','period'].includes(f.field))
  const check = say('Check the date in the original. The text is unclear or has multiple dates.',
    'తేదీ స్పష్టంగా లేదు లేదా ఒకటి కంటే ఎక్కువ తేదీలు ఉన్నాయి. అసలు పత్రంలో సరిచూడండి.')
  for (const group of [schedule, replies, matches('filed')]) {
    const fact = group[0]
    if (!fact) continue
    if (new Set(group.map(f => f.field + ':' + (dateValue(f.quote)?.display.en ?? f.quote))).size > 1) {
      put(check)
      continue
    }
    const phrase = eventPhrases[fact.field]
    const value = fact.field === 'period' ? fact.display : dateValue(fact.quote)?.display
    if (!phrase || !value || uncertain(fact)) {
      put(group === replies ? say('Check the exact reply terms in the original.', 'జవాబు ఇచ్చే గడువును అసలు నోటీసులో చూడండి.') : check, fact)
    } else {
      put(say(...phrase).replace('…', value[lang]), fact)
    }
  }
  // Even when a model spots a date, require the hearing wording and entire date on that line.
  const possible = matches('otherDate').filter(f => f.ai && !uncertain(f))
  if (!schedule.length && possible.length === 1) {
    const source = possible[0]!
    const quote = /^(?:the hearing is (?:scheduled|listed) for|the matter will be heard on) (.+)$/i.exec(source.quote)?.[1]
    const date = quote && dateValue(quote)
    if (date) put(say('Check the hearing date mentioned in the notice, ' + date.display.en + '.',
      'విచారణకు సంబంధించి పేర్కొన్న ' + date.display.te + ' తేదీని సరిచూడండి.'), source)
  }
  if (!rows.length) put(say('There is too little clear information for a summary. Check the original and label any missing details.',
    'సారాంశం ఇవ్వడానికి స్పష్టమైన వివరాలు సరిపోలేదు. అసలు పత్రాన్ని చూసి అవసరమైన వివరాలకు శీర్షికలు జోడించండి.'))
  return rows
}
