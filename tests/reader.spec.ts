import { test, expect } from '@playwright/test'

for (const lang of ['en', 'te'] as const) {
  test(lang + ' sample, change of date and keyboard controls', async ({ page }, info) => {
    const te = lang === 'te'
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/')
    await page.getByRole('button', {name: te ? 'తెలుగు' : 'English', exact: true}).click()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: info.outputPath('home.png'), fullPage: true })
    if (info.project.name === 'phone') {
      const menu = page.getByRole('button', { name: te ? 'మెనూ' : 'Menu' })
      await menu.press('Enter')
      await page.keyboard.press('Tab')
      await expect(page.locator('nav a').first()).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(menu).toBeFocused()
    }
    await page.getByRole('link', { name: te ? 'నమూనా చూడండి' : 'Try a sample', exact: true }).press('Enter')
    await expect(page).toHaveURL(/#reader$/)
    const mark = page.locator('.document mark')
    await expect(mark).toContainText('18 March')
    await page.getByRole('button', {name: /Courtroom 2|కోర్టు గది/}).press('Enter')
    await expect(mark).toHaveText('Courtroom 2, Block A')
    await page.getByRole('combobox').selectOption('1')
    await expect(mark).toContainText('25 March')
    await page.getByRole('button', { name: te ? 'తేదీల క్రమం' : 'Timeline' }).press('Space')
    await expect(page.locator('.events button')).toHaveCount(4)
    await page.locator('.events button').nth(2).press('Enter')
    await expect(mark).toContainText('18 March')
    await page.getByRole('button', {name: te ? 'తర్వాతి పేజీ' : 'Next page'}).press('Enter')
    await expect(page.locator('.document article')).toContainText('rescheduling')
    const expand = page.getByRole('button', {name: te ? 'నోటీసును పెద్దగా చూడండి' : 'Enlarge notice'})
    await expand.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', {name: te ? 'అక్షరాలు పెద్దవి చేయండి' : 'Increase text size'}).press('Enter')
    await page.keyboard.press('Escape')
    await expect(expand).toBeFocused()
    await page.getByRole('combobox').selectOption('2')
    await expect(mark).toContainText('1? March')
    await expect(page.locator('.warn')).toBeVisible()
    await page.getByRole('button', {name: te ? 'English' : 'తెలుగు', exact:true}).click()
    await expect(mark).toContainText('1? March')
    await page.locator('summary').first().press('Enter')
    await expect(page.locator('details[open] p')).toBeVisible()
    await expect(page.locator('footer a').first()).toHaveAttribute('href', 'https://services.ecourts.gov.in/ecourtindia_v6/')
    expect(errors).toEqual([])
  })
}

test('all sample views fit without horizontal scrolling', async ({page}) => {
  await page.goto('/')
  for (const name of ['English', 'తెలుగు']) {
    await page.getByRole('button', {name, exact: true}).click()
    await page.getByRole('combobox').selectOption('1')
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name + ' at ' + width).toBeLessThanOrEqual(width)
      expect(await page.locator('.document .tools').evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1)
    }
  }
})


test('open the five extra summaries and their original wording using the keyboard', async ({page}) => {
  await page.goto('/#reader')
  const brief = page.locator('.brief')
  const examples = [
    ['explanation','వివరణ'], ['witness','సాక్షిగా'], ['documents','పత్రాలను'],
    ['mediator','మధ్యవర్తితో'], ['Lok Adalat','లోక్ అదాలత్'],
  ]
  for (const [i, pair] of examples.entries()) {
    await page.getByRole('combobox').selectOption(String(i+3))
    await expect(brief).toContainText(pair[0]!)
    await brief.locator('.sentence button').last().press('Enter')
    const mark = await page.locator('.document mark').innerText()
    await expect(brief.locator('blockquote')).toContainText(mark)
    await page.locator('header [lang=te]').press('Enter')
    await expect(brief).toContainText(pair[1]!)
    await expect(page.locator('.document mark')).toHaveText(mark)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    await page.locator('header [lang=en]').press('Enter')
  }
})
