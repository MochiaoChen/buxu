import { chromium } from 'playwright'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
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
const a = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const err = []
a.on('pageerror', (e) => err.push(e.message))
a.setDefaultTimeout(12000)
const go = async (p) => {
  await a.goto(url + '#' + p)
  await a.waitForTimeout(400)
}
const btn = (label) => a.getByRole('button', { name: label, exact: true }).first()
const snap = async (name) => {
  await a.waitForTimeout(470)
  if (process.env.SHOTS) await a.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}
async function width() {
  const [doc, screen] = await a.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  assert.ok(doc <= screen + 1, a.url() + ':' + doc + '/' + screen)
}
try {
  await go('home')
  await a.locator('.orbit').waitFor()
  await snap('phone-home')
  await btn('外观与字号').click()
  await snap('phone-themes')
  for (let option of [
    '浅色',
    '深色',
    '跟随系统',
    '鸢尾',
    '石墨',
    '琥珀',
    '潮汐',
    '偏大',
    '大号',
    '标准',
    '深色',
  ]) {
    await btn(option).click()
    assert.equal(await btn(option).getAttribute('aria-pressed'), 'true')
  }
  await btn('关闭外观').click()
  for (let n of [509, 121, 418, 115, 308, 501, 627, 701, 702]) {
    await go('p/' + n)
    await a.locator('.diagram').waitFor()
    await btn('下一帧').click()
    await btn('下一帧').click()
    await snap('phone-' + n)
    await width()
  }
  await btn('打开编辑器').click()
  await a.locator('.cm-editor').waitFor()
  await btn('返回阅读').click()
  await a.locator('.diagram').waitFor()
  await go('p/115/guide')
  await btn('运行当前代码').click()
  await a.locator('.output pre').getByText('Hello, World!').waitFor()
  await btn('返回阅读').click()
  await btn('外观与字号').click()
  await btn('浅色').click()
  await btn('鸢尾').click()
  await btn('大号').click()
  await btn('关闭外观').click()
  await a.setViewportSize({ width: 320, height: 720 })
  for (const path of [
    'home',
    'p/418/learn',
    'p/121/learn',
    'p/509/learn',
    'p/501/learn',
    'p/630/answer',
    'bank',
    'courses',
    'review',
    'data',
    'exam',
  ]) {
    await go(path)
    await width()
    if (['p/121/learn', 'p/630/answer', 'home'].includes(path)) await snap('narrow' + path.split('/')[1])
  }
  await a.setViewportSize({ width: 1360, height: 920 })
  await go('p/509/learn')
  await btn('放大或还原').click()
  await btn('跟着代码看').click()
  await btn('下一帧').click()
  await snap('light-wave')
  await a.keyboard.press('Escape')
  await btn('外观与字号').click()
  await btn('深色').click()
  await btn('标准').click()
  await btn('潮汐').click()
  await btn('关闭外观').click()
  await go('p/418/learn')
  await btn('放大或还原').click()
  await btn('跟着代码看').click()
  for (let i = 0; i < 4; i++) await btn('下一帧').click()
  await snap('dark-tree')
  await a.keyboard.press('Escape')
  assert.deepEqual(err, [])
  console.log(
    'PASS mobile interaction, 9 animated examples, modes and themes, narrow viewport, expanded view, editor visibility',
  )
} finally {
  console.log(err)
  await browser.close()
}
