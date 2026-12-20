import { extras } from '../site/extraPractice.js'
// Run against the production build served locally. This script uses only a fresh browser profile.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import bank from '../site/bank.json' with { type: 'json' }
import paths from '../site/paths.js'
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
  await a.locator('.orbit canvas').waitFor()
  await a.waitForTimeout(380)
  await snap('study-home')
  await t('开始学习').click()
  await t('运行当前代码').click()
  await a.locator('.output pre').getByText('Hello, World!').waitFor()
  await t('跳过引导').click()
  await t('题目').click()
  await a.reload()
  await t('运行样例').waitFor()
  await edit(a, 'def solve(a):\n    return 0')
  await t('提交').click()
  await a.locator('.resulttitle .bad').waitFor()
  await t('逐行调试').click()
  await a.locator('.trace').waitFor()
  await edit(a, map[115].ref)
  await a.locator('.trace').waitFor({ state: 'hidden' })
  await t('自定义输入').click()
  await a.locator('textarea:visible').fill('[[10,20,30]]')
  await t('运行输入').click()
  await a.locator('.resulttitle .good').waitFor()
  await t('提交').click()
  await a.locator('.resulttitle .good').waitFor()
  assert.equal((await state()).records[115].passed, true)
  await snap('solved')
  await t('动画讲解').click()
  await a.getByLabel('下一帧').click()
  await a.locator('.explain').getByText('跳过 5').waitFor()
  await a.getByLabel('我的预测').fill('不计入')
  await t('看解答').click()
  await a.getByLabel('放大或还原').click()
  await t('跟着代码看').click()
  await a.getByLabel('下一帧').click()
  assert.equal(await a.locator('.diagram .explain').count(), 1)
  assert.equal(await a.locator('.diagram .controls').count(), 1)
  await a.locator('.companion .highlight').waitFor()
  await a.keyboard.press('Escape')
  await t('题目').click()
  await a.reload()
  await t('独立重练').click()
  await edit(a, map[115].ref)
  await t('提交').click()
  await a.locator('.resulttitle .good').waitFor()
  assert.equal((await state()).records[115].assisted, false)
  assert.equal((await state()).records[115].prediction, '不计入')
  console.log(
    'PASS guide, editing, wrong answer, debug, stale output, custom input, grading, prediction, solo practice',
  )
  const b = await ctx.newPage()
  await goto(b, 'p/126')
  await edit(b, map[126].ref)
  await a.reload()
  await t('提交').waitFor()
  assert.equal((await state()).records[126].code, map[126].ref)
  assert.equal((await state()).records[115].passed, true)
  await edit(a, 'def solve(a):\n    return 0')
  await goto(b, 'p/115')
  await b.locator('.reader h2').getByText(map[115].title).waitFor()
  await edit(b, map[115].ref)
  await a.bringToFront()
  await t('提交').click()
  await a.locator('.resulttitle .bad').waitFor()
  await b.close()
  console.log('PASS multiple tabs, distinct records, same problem grades visible editor')
  await goto(a, 'bank')
  await a.locator('[type=search]').fill('509')
  await a.locator('.item').first().waitFor()
  assert.equal(await a.locator('.item').count(), 1)
  await a.getByLabel('收藏 腐烂的橘子').click()
  await goto(a, 'data')
  const event = a.waitForEvent('download')
  await t('导出进度').click()
  const backup = await readFile(await (await event).path())
  const v = JSON.parse(backup)
  v.records['115'].step = -1
  const upload = (buffer) =>
    a
      .locator('input[type=file]')
      .setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer })
  await upload(Buffer.from(JSON.stringify(v)))
  await a.locator('[role=alert]').waitFor()
  await upload(backup)
  await t('确认导入').click()
  await t('恢复上次导入前的状态').waitFor()
  console.log('PASS search, bookmark, export, invalid file rejection, import and recovery point')
  await goto(a, 'exam')
  await t('开始模拟').click()
  await t('确认开始计时').click()
  await a.locator('.examnav').waitFor()
  let e = (await state()).exam
  assert.deepEqual(
    e.ids.map((n) => map[n].difficulty),
    bank.examPlan,
  )
  await edit(a, map[e.ids[0]].ref)
  await t('提交').click()
  await a.locator('.resulttitle .good').waitFor()
  await a.locator('.examnav button').nth(1).click()
  await a.reload()
  await a.locator('.examnav').waitFor()
  assert.equal((await state()).exam.index, 1)
  await t('交卷').click()
  await t('12.5 分').waitFor()
  assert.equal((await state()).history[0].score, 12.5)
  console.log('PASS exam plan, actual submission, navigation, persistence, score')
  await a.setViewportSize({ width: 390, height: 844 })
  for (const route of [
    'home',
    'bank',
    'review',
    'data',
    'exam',
    'courses',
    'courses/0',
    'p/115/guide',
    'p/308/learn',
    'p/501/learn',
    'p/509/learn',
    'p/630/answer',
  ]) {
    await goto(a, route)
    await a.waitForTimeout(90)
    await width()
  }
  await a.setViewportSize({ width: 1360, height: 900 })
  await goto(a, 'courses')
  await a.locator('.topic').first().waitFor()
  assert.equal(await a.locator('.topic').count(), paths.length)
  assert.equal(new Set(paths.flatMap((t) => t.ids)).size, 164)
  assert.equal(new Set(paths.map((t) => t.topic)).size, 18)
  console.log('PASS mobile widths and course coverage')
  await goto(a, 'p/418/studio')
  await a.locator('.bigplay .visualStage').waitFor()
  assert.equal(await a.locator('.bigplay .companion').count(), 0)
  await t('跟着代码看').click()
  await a.locator('.bigplay .companion .highlight').waitFor()
  await a.keyboard.press('ArrowRight')
  await a.keyboard.press('Escape')
  await a.locator('.bigplay').waitFor({ state: 'hidden' })
  assert.equal(new URL(a.url()).hash, '#p/418/learn')
  if (process.env.ALL) {
    for (const p of [...bank.problems, ...extras]) {
      await goto(a, 'p/' + p.n + '/learn')
      await a.locator('.reader h2').getByText(p.title, { exact: true }).waitFor()
      await a.locator('.diagram').waitFor()
      await t('样例 A').click()
      await t('样例 B').waitFor()
      await a.getByLabel('步骤', { exact: true }).press('End')
      await width()
      assert.equal(await a.locator('.diagram .explain').count(), 1)
      assert.equal(await a.locator('.diagram .controls').count(), 1)
      if ([209, 215, 231, 301, 308, 324, 325, 501, 509, 121].includes(p.n)) await snap('algo' + p.n)
      if (errors.length) throw new Error(errors.join('\n'))
    }
    console.log('PASS 166 browser lesson routes, stage A to B, final frame and width')
  }
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.log(errors)
  await snap('last')
  await browser.close()
}
