import { existsSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test.skip(process.env.NOTICE_AI === 'browser' || !existsSync('public/minilm/model_quantized.onnx'),
  'Run pnpm ai:setup first to exercise the live MiniLM demo')

// These are the source quotes and display translations expected from the fictional PDF.
const expected = [
  ['The hearing is scheduled for 22 April 2027 at 10:30 am.', 'విచారణ 22 ఏప్రిల్ 2027 ఉదయం 10:30 గంటలకు జరుగుతుంది.'],
  ['District Civil Court, Hyderabad', 'జిల్లా సివిల్ కోర్టు, హైదరాబాద్'],
  ['Proceed to Courtroom 4 on the first floor.', 'మొదటి అంతస్తులోని 4వ కోర్టు గదికి వెళ్లండి.'],
  ['Please carry a copy of your written response.', 'మీ లిఖితపూర్వక సమాధానం ప్రతిని తీసుకురండి.'],
  ['Summons to appear', 'హాజరు కావడానికి సమన్లు'],
  ['DEMO/42/2027', 'DEMO/42/2027'],
  ['6 April 2027', '6 ఏప్రిల్ 2027'],
  ['Parties: Ananya Rao v. Vikram Sen', 'అనన్య రావు వర్సెస్ విక్రమ్ సేన్'],
  ['Vikram Sen, respondent', 'విక్రమ్ సేన్, ప్రతివాది'],
] as const

test('live AI sample maps nine bilingual details to the same PDF quotes', async ({page}, info) => {
  test.setTimeout(60000)
  const modelLoads: string[] = []
  const external: string[] = []
  page.on('request', req => {
    const url = new URL(req.url())
    if (url.pathname.endsWith('model_quantized.onnx')) modelLoads.push(url.pathname)
    if (url.protocol.startsWith('http') && url.origin !== 'http://127.0.0.1:5194') external.push(url.hostname)
  })
  await page.goto('/')
  expect(modelLoads).toHaveLength(0)
  await page.getByRole('link', {name:'Try AI sample'}).press('Enter')
  await expect(page.locator('.report')).toContainText('MiniLM suggested 5', {timeout:25000})
  const rows = page.locator('.fact')
  const mark = page.locator('.document mark')
  await expect(rows).toHaveCount(9)
  await expect(rows.filter({has:page.locator('.ai-tag')})).toContainText([
    /^Date to check/, /^Court /, /^Location /, /^Instruction /, /^Notice type /,
  ])
  const languages = page.locator('.demo-languages')
  for (const lang of ['en', 'te']) {
    if (lang === 'te') await languages.getByRole('button', {name:'తెలుగు'}).press('Enter')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('.ai-tag')).toHaveCount(5)
    await expect(page.locator('.fact strong')).toHaveText(expected.map(pair => pair[lang === 'te' ? 1 : 0]))
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    await page.locator('#reader').screenshot({path:info.outputPath(lang + '.png')})
    for (let i = expected.length - 1; i >= 0; --i) {
      await rows.nth(i).press('Enter')
      await expect(mark).toHaveText(expected[i]![0])
    }
  }
  await page.locator('.switches button').last().press('Enter')
  await expect(rows).toHaveCount(2)
  await expect(rows.first()).toContainText('6 ఏప్రిల్')
  await expect(rows.last()).toContainText('22 ఏప్రిల్')
  await page.locator('.switches button').first().press('Enter')
  await page.locator('.label-row button').press('Enter')
  await expect(page.locator('canvas')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.fact-body .clear').press('Enter')
  await expect(rows).toHaveCount(4)
  await expect(page.locator('.ai-tag')).toHaveCount(0)
  await page.locator('.workspace-head .clear').press('Enter')
  await expect(page.locator('.specimen').first()).toBeVisible()
  await expect(page).not.toHaveURL(/sample=ai/)
  expect(modelLoads).toHaveLength(1)
  expect(external).toEqual([])
})

test('missing model leaves the four printed details and supports retry', async ({page}) => {
  const path = '**/minilm/model_quantized.onnx'
  await page.context().route(path, route => route.abort())
  await page.goto('/?sample=ai#reader')
  await expect(page.locator('.assistant')).toContainText('Could not read', {timeout:15000})
  await expect(page.locator('.fact')).toHaveCount(4)
  await expect(page.locator('.ai-tag')).toHaveCount(0)
  await page.context().unroute(path)
  await page.getByRole('button',{name:'Suggest labels with AI'}).press('Enter')
  await expect(page.locator('.ai-tag')).toHaveCount(5, {timeout:20000})
  await expect(page.locator('.fact')).toHaveCount(9)
})
