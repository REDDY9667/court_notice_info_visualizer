import { withFormats } from './formats'
import type { ScanLine } from './ocr'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { Field, Language } from './copy'

export type Fact = {
  field: Field
  page: number
  line: number
  quote: string
  display?: Record<Language, string>
  manual?: boolean
  ai?: boolean
  stamp?: number
  through?: number
  plot?: { id: string, area: number }
}

export type Notice = {
  pdf?: PDFDocumentProxy
  scans?: Record<number, ScanLine[]>
  ocrFailed?: boolean
  demo?: 'complete' | 'failed'
  pages: string[][]
  facts: Fact[]
}

export const dateFields = new Set<Field>(['appearance', 'meeting', 'due', 'period', 'filed', 'agreement', 'sale', 'deadline', 'issue', 'hearing', 'previous', 'revised', 'update', 'otherDate', 'unclear'])

const court = 'Civil Judge, Chandigarh'
const reference = 'DEMO / 27 / 2027'
const hearing = '18 March 2027 at 10:30 am'
const moved = '25 March 2027 at 10:30 am'
const room = 'Courtroom 2, Block A'
const request = 'Bring a copy of this notice.'
const date = '4 March 2027'
const later = '11 March 2027'

function fact(field: Field, page: number, line: number, quote: string, te: string): Fact {
  return { field, page, line, quote, display: { en: quote, te } }
}

const first = [
  'In the Court of the ' + court,
  'Notice of hearing',
  'Case No. ' + reference + '     •     Issued ' + date,
  'To the respondent,',
  'You are directed to appear before this court on ' + hearing + ' in ' + room + '.',
  request,
  'Fictional example for practice only',
]

const update = [
  first[0]!, 'Notice of rescheduling',
  'Case No. ' + reference + '     •     Issued ' + later,
  'To the respondent,',
  'The hearing previously listed for 18 March 2027 has been moved to ' + moved + ' in ' + room + '.',
  request, first[6]!,
]

const unclear = [...first]
unclear[4] = 'You are directed to appear on 1? March 2027 in ' + room + '.'

const extraSamples = [
  ['Show-cause notice', 'Reply within 15 days of receipt of this notice.'],
  ['Summons to a witness', 'Date of appearance: 7 April 2032 at 11:00 am'],
  ['Summons to produce documents', 'Date of appearance: 9 April 2032', 'Records listed: entry register and delivery slips.'],
  ['Notice of mediation', 'Mediation date: 12 May 2032 at 2:00 pm'],
  ['National Lok Adalat Notice', 'Session date: 17 July 2032 at 10:00 am'],
]

export function sample(index: number): Notice {
  const extra = extraSamples[index - 3]
  if (extra) {
    const id = 'DEMO / ' + (40 + index) + ' / 2032'
    const pages = [[first[0]!, extra[0]!, 'Case No. ' + id, 'To the respondent,', ...extra.slice(1), first[6]!]]
    return { pages, facts: withFormats(pages, [
      fact('court', 0, 0, court, 'సివిల్ జడ్జి, చండీగఢ్'), fact('case', 0, 2, id, id),
      fact('recipient', 0, 3, 'respondent', 'ప్రతివాది'),
    ]) }
  }
  const page = index === 1 ? 1 : 0
  const issued = fact('issue', 0, 2, date, '4 మార్చి 2027')
  const original = fact('hearing', 0, 4, hearing, '18 మార్చి 2027, ఉదయం 10:30')
  const current = index === 1
    ? fact('revised', 1, 4, moved, '25 మార్చి 2027, ఉదయం 10:30')
    : index === 2 ? fact('unclear', 0, 4, '1? March 2027', '1? మార్చి 2027') : original
  return {
    pages: index === 1 ? [first, update] : [index === 2 ? unclear : first],
    facts: [
      current,
      fact('court', page, 0, court, 'సివిల్ జడ్జి, చండీగఢ్'),
      fact('room', page, 4, room, 'కోర్టు గది 2, బ్లాక్ ఎ'),
      fact('case', page, 2, reference, reference),
      fact('recipient', page, 3, 'respondent', 'ప్రతివాది'),
      fact('instruction', page, 5, request, 'ఈ నోటీసు ప్రతిని తీసుకురండి.'),
      issued,
      ...(index === 1 ? [fact('update', 1, 2, later, '11 మార్చి 2027'), { ...original, field: 'previous' as const }] : []),
    ],
  }
}
