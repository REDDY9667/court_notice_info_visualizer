import { test, expect, type Browser } from '@playwright/test'

// Only synthetic text printed as pixels. No selectable text for PDF.js to extract.
async function imagePdf(browser: Browser, lines: string[], withTextPage = false) {
  const printer = await browser.newPage()
  try {
    await printer.goto('/')
    await printer.evaluate(async ({lines, withTextPage}) => {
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
      if (withTextPage) {
        const p = document.createElement('p')
        p.style.breakBefore = 'page'
        p.textContent = 'Case No. DEMO-999'
        document.body.appendChild(p)
      }
    }, {lines, withTextPage})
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
  ], true)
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
  await page.locator('header [lang="te"]').press('Enter')
  await expect(page.locator('.ocr-bar')).toContainText('స్కాన్')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})
