export type Language = 'en' | 'te'

const en = {
  brand: 'Notice Mitra', skip: 'Skip to the reader', menu: 'Menu', language: 'Language',
  reader: 'Notice reader', how: 'How it works', faq: 'FAQs', faqTitle: 'Common questions',
  title: 'Understand your', emphasis: 'court notice.',
  intro: 'Find hearing dates, court details and instructions in your notice, with guidance in English and Telugu.',
  sample: 'Try a sample', sampleTag: 'Fictional sample', sampleChoice: 'Choose a sample notice',
  examples: ['Hearing notice', 'Rescheduled hearing', 'Unclear date'],
  details: 'Key details', dates: 'Timeline', original: 'Original notice', expand: 'Enlarge notice',
  close: 'Close', page: 'Page', next: 'Next page', previous: 'Previous page',
  larger: 'Increase text size', smaller: 'Decrease text size',
  labels: {
    hearing: 'Hearing date', revised: 'Revised hearing', previous: 'Original hearing · replaced',
    issue: 'Notice issued', update: 'Update issued', court: 'Court', room: 'Location',
    case: 'Case number', instruction: 'Instruction', recipient: 'Addressed to',
    time: 'Time', otherDate: 'Date to check', unclear: 'Date needs review',
  },
  detailHint: 'Select a detail to see its source in the notice.',
  dateHint: 'Dates are shown as printed. Check the latest notice for changes.',
  conflict: 'The new notice replaces the earlier hearing date. Check both pages.',
  unclear: 'The day is unreadable. Check a clearer copy or contact the court.',
  check: 'Verify the date', none: 'No labelled dates found. Check all pages of your notice.',
  sampleNote: 'This example is fictional. Check your own notice and the official court record.',
  openCourt: 'Open eCourts', external: 'Opens in a new tab',
  steps: [
    ['Choose a notice', 'Try a fictional example to learn which dates and instructions to look for.'],
    ['Check the wording', 'Select a detail to highlight its source. Use the timeline to compare dates.'],
    ['Verify with the court', 'Check the latest details on eCourts or contact the issuing court before acting.'],
  ],
  questions: [
    ['What changes when I switch to Telugu?', 'The controls, explanations and sample details change language. The original notice stays in its source language so you can check the exact wording.'],
    ['How do I check for a changed hearing date?', 'Try the rescheduled hearing sample and choose Timeline to compare the two notices. For your case, check the latest official record on eCourts. The reader does not monitor changes.'],
    ['What if a date or instruction is unclear?', 'Check the full original document. Ask the issuing court or a qualified legal professional if something is unclear. The reader does not calculate legal deadlines.'],
  ],
  independent: 'Independent guide. No affiliation with any court. For information only.',
  top: 'Back to top',
}

const te: typeof en = {
  brand: 'నోటీసు మిత్ర', skip: 'నోటీసు రీడర్‌కు వెళ్లండి', menu: 'మెనూ', language: 'భాష',
  reader: 'నోటీసు రీడర్', how: 'ఎలా పనిచేస్తుంది?', faq: 'ప్రశ్నలు', faqTitle: 'తరచూ అడిగే ప్రశ్నలు',
  title: 'మీ కోర్టు నోటీసును', emphasis: 'అర్థం చేసుకోండి.',
  intro: 'మీ నోటీసులోని విచారణ తేదీలు, కోర్టు వివరాలు, సూచనలను తెలుగు లేదా ఇంగ్లీష్‌లో తెలుసుకోండి.',
  sample: 'నమూనా చూడండి', sampleTag: 'కల్పిత నమూనా', sampleChoice: 'నమూనా నోటీసును ఎంచుకోండి',
  examples: ['విచారణ నోటీసు', 'మారిన విచారణ తేదీ', 'స్పష్టంగా లేని తేదీ'],
  details: 'ముఖ్య వివరాలు', dates: 'తేదీల క్రమం', original: 'అసలు నోటీసు', expand: 'నోటీసును పెద్దగా చూడండి',
  close: 'మూసివేయండి', page: 'పేజీ', next: 'తర్వాతి పేజీ', previous: 'ముందు పేజీ',
  larger: 'అక్షరాలు పెద్దవి చేయండి', smaller: 'అక్షరాలు చిన్నవి చేయండి',
  labels: {
    hearing: 'విచారణ తేదీ', revised: 'కొత్త విచారణ తేదీ', previous: 'పాత విచారణ తేదీ · మారింది',
    issue: 'నోటీసు జారీ', update: 'మార్పు నోటీసు జారీ', court: 'న్యాయస్థానం', room: 'స్థలం',
    case: 'కేసు సంఖ్య', instruction: 'సూచన', recipient: 'నోటీసు అందుకోవాల్సిన వ్యక్తి',
    time: 'సమయం', otherDate: 'తనిఖీ చేయాల్సిన తేదీ', unclear: 'తేదీని సరిచూడాలి',
  },
  detailHint: 'ఒక వివరాన్ని ఎంచుకుంటే నోటీసులో దానికి సంబంధించిన వాక్యం కనిపిస్తుంది.',
  dateHint: 'నోటీసులో ఉన్న తేదీలివి. మార్పుల కోసం తాజా నోటీసు చూడండి.',
  conflict: 'కొత్త నోటీసులో విచారణ తేదీ మారింది. రెండు పేజీలూ చూడండి.',
  unclear: 'తేదీ సరిగా కనిపించడం లేదు. స్పష్టమైన ప్రతిని చూడండి లేదా కోర్టును సంప్రదించండి.',
  check: 'తేదీని నిర్ధారించుకోండి', none: 'ఏ తేదీకి సంబంధించిన వివరాలు గుర్తించలేకపోయాం. అన్ని పేజీలూ చూడండి.',
  sampleNote: 'ఇది కల్పిత ఉదాహరణ. మీ నోటీసును, కోర్టు అధికారిక రికార్డును సరిచూసుకోండి.',
  openCourt: 'ఈకోర్ట్స్ తెరవండి', external: 'కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది',
  steps: [
    ['నోటీసు ఎంచుకోండి', 'నోటీసులో ఏ తేదీలు, సూచనలు చూడాలో తెలుసుకోవడానికి నమూనా చూడండి.'],
    ['అసలు వాక్యం చూడండి', 'వివరాన్ని ఎంచుకుంటే సంబంధిత వాక్యం కనిపిస్తుంది. తేదీల క్రమంలో మార్పులను పోల్చి చూడండి.'],
    ['కోర్టుతో నిర్ధారించుకోండి', 'ఏ చర్య తీసుకునే ముందైనా ఈకోర్ట్స్‌లో తాజా వివరాలు చూడండి లేదా నోటీసు జారీ చేసిన కోర్టును సంప్రదించండి.'],
  ],
  questions: [
    ['తెలుగులోకి మార్చితే ఏమవుతుంది?', 'మెనూలు, వివరణలు, నమూనా వివరాలు తెలుగులో కనిపిస్తాయి. పదాలను సరిచూడటానికి అసలు నోటీసు అదే భాషలో ఉంటుంది.'],
    ['విచారణ తేదీ మారిందో లేదో ఎలా తెలుసుకోవాలి?', 'మారిన విచారణ తేదీ నమూనాలో తేదీల క్రమాన్ని ఎంచుకొని రెండు నోటీసులనూ పోల్చండి. మీ కేసుకు సంబంధించి ఈకోర్ట్స్‌లో తాజా వివరాలు చూడండి. ఇక్కడ మార్పులు వాటంతట అవే కనిపించవు.'],
    ['తేదీ లేదా సూచన స్పష్టంగా లేకపోతే ఏం చేయాలి?', 'అసలు నోటీసు పూర్తిగా చదవండి. సందేహాలు ఉంటే నోటీసు జారీ చేసిన కోర్టును లేదా న్యాయవాదిని సంప్రదించండి. ఈ రీడర్ చట్టపరమైన గడువులను లెక్కించదు.'],
  ],
  independent: 'ఇది స్వతంత్ర సమాచార వేదిక. ఏ కోర్టుతోనూ అనుబంధం లేదు.',
  top: 'పైకి వెళ్లండి',
}

export const copy = { en, te }
export type Field = keyof typeof en.labels
