// Run against the production build served locally. This script uses only a fresh browser profile.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import bank from '../site/bank.json' with { type: 'json' }
const map = Object.fromEntries(bank.problems.map((p) => [p.n, p]))
const dir = homedir() + '/Library/Caches/ms-playwright'
const exe =
  process.env.CHROME_PATH ||
  (existsSync(dir)
    ? readdirSync(dir)
        .reverse()
        .map((n) => dir + '/' + n + '/chrome-headless-shell-mac-' + process.arch + '/chrome-headless-shell')
        .find(existsSync)
    : undefined)
const url = process.env.SITE || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({ executablePath: exe })
const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1360, height: 900 } })
const errors = []
ctx.on('page', (p) => {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('dialog', (d) => d.accept())
})
const a = await ctx.newPage()
ctx.setDefaultTimeout(6500)
const t = (str) => a.getByText(str, { exact: true }).first()
async function goto(page, route) {
  await page.goto(url + '#' + route)
  await page.locator('main').waitFor()
}
async function edit(page, code) {
  const editor = page.locator('.cm-content')
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
}
const snap = (name) => process.env.SHOTS && a.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
const state = () => a.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1')))
async function width() {
  assert.equal(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, a.url())
}
try {
  await goto(a, 'home')
  await a.locator('.orbit').waitFor()
  assert.equal(await a.locator('.progressStrip').count(), 0)
  await goto(a, 'progress')
  await t('显示选项').click()
  await a.locator('.displayOptions input').first().check()
  await a.locator('.displayOptions input').last().check()
  await goto(a, 'home')
  await t('签到 +2').click()
  await a.locator('.rewardPop').waitFor()
  await t('已签到').waitFor()
  await a.reload()
  await t('已签到').waitFor()
  await goto(a, 'progress')
  const points = () => a.locator('.scoreList strong').first().innerText()
  assert.equal(await points(), '2')
  const select = a.getByLabel('练习难度')
  await select.selectOption('5')
  assert.equal(await a.locator('.levelLine .target').innerText(), '困难')
  await a.reload()
  assert.equal(await select.inputValue(), '5')
  await select.selectOption('0')
  await goto(a, 'p/115/guide')
  await t('运行当前代码').click()
  await a.locator('.output pre').getByText('Hello, World!').waitFor()
  await t('题目').click()
  for (const n of [115, 126]) {
    await goto(a, 'p/' + n + '/problem')
    await a.getByText(map[n].title, { exact: true }).first().waitFor()
    await edit(a, map[n].ref)
    await t('提交').click()
    await a.locator('.resulttitle .good').waitFor()
    assert.equal((await state()).skill.level, n === 115 ? 1 : 2)
    if (n === 115) {
      await t('提交').click()
      await a.locator('.resulttitle .good').waitFor()
      assert.equal((await state()).skill.level, 1)
    }
  }
  await a.reload()
  await goto(a, 'progress')
  await a.locator('.scoreList').waitFor()
  assert.equal(await points(), '47')
  assert.equal(await a.locator('.levelLine .target').innerText(), '基础')
  await snap('upgraded')
  await a.locator('.goTrain').click()
  const n = +a.url().split('/').at(-2)
  assert.equal(map[n].difficulty, 2)
  await t('题目').click()
  for (const wrong of [1, 2, 3]) {
    await edit(a, 'def solve(*args):\n    return -999' + wrong)
    await t('提交').click()
    await a.locator('.resulttitle .bad').waitFor()
    assert.equal((await state()).skill.level, wrong === 1 ? 2 : 1)
  }
  await a.locator('.nextPlan').waitFor()
  await goto(a, 'p/121/learn')
  const step = a.getByLabel('步骤', { exact: true })
  await step.press('End')
  assert.equal((await state()).rewards['watch:121'], undefined)
  await step.press('Home')
  for (let i = 0; i < 4; i++) await a.getByLabel('下一帧').click()
  await goto(a, 'progress')
  await a.locator('.scoreList').waitFor()
  assert.equal(await points(), '50')
  await a.reload()
  assert.equal(await points(), '50')
  assert.equal(await a.locator('.levelLine .target').innerText(), '入门')
  for (const widthPx of [320, 390, 768, 1024, 1360]) {
    await a.setViewportSize({ width: widthPx, height: 860 })
    await width()
    if (widthPx === 390) await snap('board-phone')
    await goto(a, 'home')
    await a.locator('.progressStrip').waitFor()
    await width()
    await goto(a, 'progress')
    await a.locator('.scoreList').waitFor()
  }
  const noStorage = await browser.newPage({ viewport: { width: 390, height: 800 } })
  noStorage.on('pageerror', (e) => errors.push(e.message))
  await noStorage.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError')
      },
    }),
  )
  await noStorage.goto(url + '#data')
  await noStorage.getByRole('heading', { name: '我的学习数据' }).waitFor()
  const file = noStorage.waitForEvent('download')
  await noStorage.getByRole('button', { name: '导出进度', exact: true }).first().click()
  assert.ok((await file).suggestedFilename().endsWith('.json'))
  await noStorage.getByRole('button', { name: '外观与字号' }).first().click()
  await noStorage.getByRole('button', { name: '浅色', exact: true }).click()
  assert.equal(await noStorage.locator('html').getAttribute('data-mode'), 'light')
  await noStorage.close()
  console.log('PASS disabled local storage, backup download and appearance fallback')
  assert.deepEqual(errors, [])
  console.log(
    'PASS actual guide, check-in, repeat, solve 115 + 126, promotion, downgrade, film credit, persisted scores, 5 widths',
  )
} finally {
  console.log(errors)
  await snap('board-end')
  await browser.close()
}
