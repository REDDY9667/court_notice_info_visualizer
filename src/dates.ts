// Keep the printed date available for source checks. Numeric dates use day-month-year.
const words = (en: string, te: string) => ({ en, te })
const months = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్',
  'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్']
const english = ['January','February','March','April','May','June','July','August','September','October','November','December']
export const datePattern = /\b(\d{1,2})(?:st|nd|rd|th)?(?:[-./]|\s+)(\d{1,2}|[A-Za-z]{3,9}|[\u0c00-\u0c7f]+)(?:[-./]|,?\s+)(\d{4})\b/gi

export function parsedDate(match: RegExpMatchArray) {
  const day = Number(match[1]), year = Number(match[3]), token = match[2]!.toLowerCase()
  const month = Number(token) || months.indexOf(token) + 1 ||
    english.findIndex(m => [m.toLowerCase(), m.slice(0,3).toLowerCase()].includes(token)) + 1
  const date = new Date(Date.UTC(year, month - 1, day))
  if (year < 1000 || month < 1 || month > 12 || !day || date.getUTCMonth() + 1 !== month) return
  return { key: date.getTime(), display: words(day + ' ' + english[month-1] + ' ' + year,
    day + ' ' + months[month-1] + ' ' + year) }
}

// Only render an isolated date (optionally with a printed time) as an event.
export function dateValue(quote: string) {
  const match = quote.matchAll(datePattern).next().value
  if (!match || match.index !== 0) return
  const parsed = parsedDate(match)
  const suffix = quote.slice(match[0].length)
  if (!parsed || !/^(?:(?:,? (?:at )?)(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s*[ap]\.?m\.?)?)?\.?$/i.test(suffix)) return
  return { stamp: parsed.key, display: {
    en: parsed.display.en + suffix.replace(/\.$/, ''),
    te: parsed.display.te + suffix.replace(/ at /i, ', ').replace(/\.$/, ''),
  } }
}
