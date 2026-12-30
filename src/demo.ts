import { classify, mergeSuggestions } from './assistant'
import type { Fact, Notice } from './notices'

// Curated display translations only for exact quotes from the bundled fictional PDF.
// They supply neither categories nor facts to the classifier.
const translations = new Map([
  ['District Civil Court, Hyderabad', 'జిల్లా సివిల్ కోర్టు, హైదరాబాద్'],
  ['Summons to appear', 'హాజరు కావడానికి సమన్లు'],
  ['6 April 2027', '6 ఏప్రిల్ 2027'],
  ['Parties: Ananya Rao v. Vikram Sen', 'అనన్య రావు వర్సెస్ విక్రమ్ సేన్'],
  ['Vikram Sen, respondent', 'విక్రమ్ సేన్, ప్రతివాది'],
  ['The hearing is scheduled for 22 April 2027 at 10:30 am.', 'విచారణ 22 ఏప్రిల్ 2027 ఉదయం 10:30 గంటలకు జరుగుతుంది.'],
  ['Proceed to Courtroom 4 on the first floor.', 'మొదటి అంతస్తులోని 4వ కోర్టు గదికి వెళ్లండి.'],
  ['Please carry a copy of your written response.', 'మీ లిఖితపూర్వక సమాధానం ప్రతిని తీసుకురండి.'],
])

export function demoTelugu(quote: string) {
  return translations.get(quote) ?? quote
}

export async function runDemo(notice: Notice, signal: AbortSignal) {
  const lines = notice.pages[0] ?? []
  let suggestions: Fact[]
  try {
    suggestions = await classify(lines, 0, signal, 'local')
  } catch {
    signal.throwIfAborted()
    return { ...notice, demo: 'failed' as const }
  }
  const facts = mergeSuggestions(notice.facts, suggestions)
  const priority = ['otherDate', 'court', 'room', 'instruction', 'type', 'case', 'issue', 'parties', 'recipient']
  facts.sort((a, b) => priority.indexOf(a.field) - priority.indexOf(b.field))
  return { ...notice, facts, demo: 'complete' as const }
}
