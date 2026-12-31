import { test, expect, type Browser } from '@playwright/test'

// Only synthetic text printed as pixels. No selectable text for PDF.js to extract.
async function imagePdf(browser: Browser, lines: string[], extraPage = '') {
  const printer = await browser.newPage()
  try {
    await printer.goto('/')
    await printer.evaluate(async ({lines, extraPage}) => {
      await document.fonts.load('42px "Noto Sans Telugu Variable"', 'తెలుగు')
      const canvas = document.createElement('canvas')
      canvas.width = 1500
      canvas.height = 1850
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'black'
      ctx.font = '42px Arial, "Noto Sans Telugu Variable"'
      lines.forEach((line, index) => ctx.fillText(line, 80, 140 + 90 * index))
      const img = document.createElement('img')
      img.src = canvas.toDataURL()
      img.style.width = '710px'
      await img.decode()
      document.body.replaceChildren(img)
      if (extraPage) {
        const p = document.createElement('p')
        p.style.breakBefore = 'page'
        p.textContent = extraPage
        document.body.appendChild(p)
      }
    }, {lines, extraPage})
    return { name:'fictional-scan.pdf', mimeType:'application/pdf', buffer:await printer.pdf() }
  } finally {
    await printer.close()
  }
}

test('read a mixed PDF, inspect the highlighted scan and clear it', async ({page, browser}) => {
  test.setTimeout(90000)
  const file = await imagePdf(browser, [
    'Court: District Court, Example Town', 'Hearing date: 19 March 2030',
    'Venue: Hall 7', 'Please bring a copy of the reply.',
  ], 'Case No. DEMO-999')
  const unexpected: string[] = []
  page.on('request', r => {
    const url = new URL(r.url())
    if (url.protocol === 'blob:') return
    if (r.method() !== 'GET' || r.postData() || url.origin !== 'http://127.0.0.1:5194' ||
      /fictional-scan|march|2030|demo-999/i.test(url.href)) unexpected.push('Unexpected request')
  })
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.locator('progress')).toBeVisible()
  await expect(page.locator('.ocr-bar')).toBeVisible({timeout:45000})
  await page.locator('.fact').filter({hasText:'19 March'}).press('Enter')
  await expect(page.locator('.document mark')).toContainText('19 March 2030')
  await page.locator('.ocr-bar button').last().press('Enter')
  await expect(page.locator('.document .scan-mark')).toBeVisible()
  await page.locator('.document .tools .square').last().press('Enter')
  await expect(page.locator('dialog .scan-mark')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.fact').filter({hasText:'DEMO-999'}).press('Enter')
  await expect(page.locator('.document mark')).toHaveText('DEMO-999')
  await expect(page.locator('.ocr-bar')).toHaveCount(0)
  await page.locator('.workspace-head .clear').press('Enter')
  await expect(page.locator('.private')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('cancel a scan and read printed Telugu without stale labels', async ({page, browser}) => {
  test.setTimeout(90000)
  const file = await imagePdf(browser, ['న్యాయస్థానం: జిల్లా కోర్టు', 'విచారణ తేదీ: 15-11-2031', 'కేసు సంఖ్య: 123/2031'])
  await page.goto('/')
  const input = page.locator('input[type=file]')
  await input.setInputFiles(file)
  await expect(page.locator('progress')).toBeVisible()
  await page.locator('.workspace-head .clear').press('Enter')
  await expect(page.locator('.specimen').first()).toBeVisible()
  await input.setInputFiles(file)
  await expect(page.locator('.document .extracted')).toContainText('విచారణ', { timeout:45000 })
  await expect(page.locator('.document .extracted')).toContainText('2031')
  await expect(page.locator('.facts')).toContainText('15 November 2031')
  await expect(page.locator('.facts')).toContainText('123/2031')
  await page.locator('header [lang="te"]').press('Enter')
  await expect(page.locator('.facts')).toContainText('15 నవంబర్ 2031')
  await expect(page.locator('.facts')).toContainText('విచారణ తేదీ')
  await expect(page.locator('.ocr-bar')).toContainText('స్కాన్')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})

test('compare individual plot areas and distinguish a filing from a hearing in both languages', async ({ browser, page }, info) => {
  test.setTimeout(90000)
  const file = await imagePdf(browser, [
    'IN THE COURT OF THE DISTRICT JUDGE', 'AT: Sample Town',
    'CAVEAT No.     OF 2031', 'BETWEEN:', 'DEMO PETITIONER', '1). SRI. DEMO RESPONDENT',
    'PETITION FILED UNDER SECTION 148-A OF C.P.C.',
    'Plot No. 51, in Survey No. 123', 'admeasuring an area of 120 Sq. Yards',
    'Plot No. 52 area 180 Sq. Yards', 'Plot No. 51, 52 total area 300 Sq. Yards',
    'Agreement of sale dated 15-07-2029', 'Sale deeds dated 19-03-2030',
    'FILED ON: 16-12-2031', 'We ask the court to issue prior notice to the applicant.',
  ])
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles(file)
  const plots = page.locator('.plots button')
  await expect(plots).toHaveCount(2, {timeout:45000})
  await expect(plots.first()).toContainText('120 sq yd')
  await expect(plots.last()).toContainText('180 sq yd')
  await plots.first().press('Enter')
  await expect(page.locator('.document mark')).toHaveCount(2)
  await expect(page.locator('.fact[aria-pressed=true]')).toContainText('Plot 51')
  await expect(page.locator('.facts')).toContainText('Caveat')
  await page.locator('.switches button').last().press('Enter')
  await expect(page.locator('.events .fact strong')).toHaveText(['15 July 2029','19 March 2030','16 December 2031'])
  await expect(page.locator('.events')).toContainText('Printed filing date')
  await expect(page.locator('.events')).not.toContainText('Hearing date')
  await page.locator('.demo-languages button').last().press('Enter')
  await expect(page.locator('.events')).toContainText('16 డిసెంబర్ 2031')
  await expect(page.locator('.events')).toContainText('దాఖలు తేదీ')
  await expect(plots.first()).toContainText('120 చ. గజాలు')
  await page.locator('.ocr-bar button').last().press('Enter')
  await expect(page.locator('.document .scan-mark')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.locator('#reader').screenshot({path:info.outputPath('fictional-timeline.png')})
})

test('local AI checks a scan and the following page without replacing printed labels', async ({ browser, page }) => {
  test.setTimeout(90000)
  const file = await imagePdf(browser, [
    'CAVEAT PETITION', 'FILED ON: 16-12-2031',
    'We ask the court to issue prior notice to the applicant.',
    'Do not issue prior notice.', 'Hearing date: 20 January 2032',
  ], 'Counsel for caveator.')
  const unexpected: string[] = []
  let model = false
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.protocol === 'blob:') return
    if (url.pathname.endsWith('.onnx')) model = true
    if (request.method() !== 'GET' || request.postData() || url.origin !== 'http://127.0.0.1:5194' ||
        /fictional-scan|2031|2032|caveator|applicant/i.test(url.href)) unexpected.push('Unexpected request')
  })
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles(file)
  const analyse = page.getByRole('button', { name:'Analyse scanned pages with AI' })
  await expect(analyse).toBeVisible({ timeout:45000 })
  expect(model).toBe(false)
  await analyse.press('Enter')
  const suggested = page.locator('.fact:has(.ai-tag)')
  await expect(suggested).toHaveCount(2, { timeout:30000 })
  expect(model).toBe(true)
  await suggested.filter({hasText:'Request for prior notice'}).press('Enter')
  await expect(page.locator('.document mark')).toContainText('ask the court')
  await page.locator('.demo-languages button').last().press('Enter')
  await expect(suggested.first()).toContainText('ముందస్తు నోటీసు')
  await suggested.filter({hasText:'న్యాయవాది'}).press('Enter')
  await expect(page.locator('.document mark')).toContainText('Counsel for caveator')
  await page.locator('.demo-languages button').first().press('Enter')
  await page.locator('.switches button').last().press('Enter')
  await expect(page.locator('.events .fact strong')).toHaveText(['16 December 2031','20 January 2032'])
  await page.locator('.switches button').first().press('Enter')
  await page.getByRole('button', {name:'Remove all AI suggestions'}).press('Enter')
  await expect(suggested).toHaveCount(0)
  await expect(page.locator('.facts')).toContainText('Printed filing date')
  expect(unexpected).toEqual([])
})


test('recognise a Telugu session notice on a scanned page', async ({ browser, page }) => {
  const file = await imagePdf(browser, ['లోక్ అదాలత్ నోటీసు', 'సమావేశ తేదీ: 18-12-2032', 'కేసు సంఖ్య: 444/2031'])
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.locator('.private')).toBeVisible({timeout:20000})
  await expect(page.locator('.facts')).toContainText('Lok Adalat notice')
  await expect(page.locator('.brief')).toContainText('possible settlement')
  await page.locator('.switches button').last().press('Enter')
  await expect(page.locator('.fact')).toHaveCount(1)
  await expect(page.locator('.fact')).toContainText('Session date')
  await page.locator('.demo-languages button').last().press('Enter')
  await expect(page.locator('.brief')).toContainText('రాజీకి')
  await expect(page.locator('.fact')).toContainText('18 డిసెంబర్ 2032')
  await expect(page.locator('.document mark')).toContainText('18-12-2032')
})
