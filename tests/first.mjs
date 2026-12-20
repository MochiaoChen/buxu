// Run against a locally served build with node tests/first.mjs. Each viewport starts with empty storage.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import guide from '../site/guide.js'

const dir = homedir() + '/Library/Caches/ms-playwright'
const exe =
  process.env.CHROME_PATH ||
  (existsSync(dir)
    ? readdirSync(dir)
        .reverse()
        .map((n) => dir + '/' + n + '/chrome-headless-shell-mac-' + process.arch + '/chrome-headless-shell')
        .find(existsSync)
    : undefined)
const site = (process.env.SITE || 'http://127.0.0.1:4173/').split('#')[0]
const lessons = guide.filter((g) => g.n === 115)
const browser = await chromium.launch({ executablePath: exe })

async function first(width, height) {
  const mobile = width < 760
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  })
  ctx.setDefaultTimeout(8000)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const lesson = page.locator('main.firstLesson')
  const button = (name) => lesson.getByRole('button', { name, exact: true })
  const press = (loc) => (mobile ? loc.tap() : loc.click())
  const choose = (name) => press(button(name))
  const item = (i, value) => '第 ' + i + ' 项，' + value
  const cell = (r, c, value) => '第 ' + r + ' 行第 ' + c + ' 列，' + value
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1')))
  const expr = (value) => lesson.getByText(value, { exact: true }).waitFor()
  const picked = () => lesson.locator('[aria-pressed="true"]').count()

  async function snap(name, at = 1360) {
    if (!process.env.SHOTS || width !== at) return
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.rewardPop').waitFor({ state: 'hidden' })
    await page.screenshot({ path: process.env.SHOTS + '/first-' + name + '.png', animations: 'disabled' })
  }
  async function step(index) {
    await lesson.getByLabel('第 ' + (index + 1) + ' 步，共 7 步', { exact: true }).waitFor()
    const fits = await lesson.evaluate((el) => {
      const visible = (b) =>
        b.getBoundingClientRect().left >= -1 && b.getBoundingClientRect().right <= innerWidth + 1
      return (
        document.documentElement.scrollWidth <= innerWidth + 1 &&
        [...el.querySelectorAll('button,textarea')].every(visible)
      )
    })
    assert.ok(fits, 'Overflow at ' + width + 'px, step ' + index)
  }
  async function guideStep(index) {
    await page.waitForURL(/#p\/115\/guide$/)
    await page.getByRole('heading', { name: lessons[index].title, exact: true }).waitFor()
    assert.equal((await state()).records[115].opening, undefined)
  }
  async function mistake(name, message) {
    const before = await picked()
    await choose(name)
    await lesson.locator('.lessonHint.tryAgain').filter({ hasText: message }).waitFor()
    assert.equal(await picked(), before)
    await button('跳过这一步').waitFor()
  }
  async function solve(name, value) {
    await choose(name)
    await expr(value)
    await lesson.locator('.lessonHint.learned').waitFor()
    assert.equal(await lesson.locator('.retryTile').count(), 0)
  }
  async function next(index) {
    await choose('下一步')
    await step(index)
  }

  try {
    await page.goto(site + '#home')
    await press(page.getByRole('link', { name: '开始学习', exact: true }))
    await page.waitForURL(/#p\/115\/start$/)
    await step(0)

    if (!mobile) {
      await choose('跳过引导')
      await guideStep(0)
      await page.goto(site + '#p/115/start')
      await step(0)
      await choose('直接看列表')
      await step(1)
      await choose('跳过这一步')
      await step(2)
      await page.reload()
      await step(2)
      await choose('上一步')
      await step(1)
      await choose('跳过小游戏')
      await guideStep(0)
      assert.equal((await state()).rewards['guide:115-0'], undefined)
      await page.goto(site + '#p/115/start')
      await step(0)
    }

    const editor = lesson.getByLabel('第一行代码', { exact: true })
    const output = lesson.locator('.helloResult pre')
    assert.equal(await editor.inputValue(), lessons[0].code)
    await choose('运行当前代码')
    await output.waitFor({ timeout: 48000 })
    assert.equal((await output.innerText()).trim(), 'Hello, World!')
    await snap('print')
    assert.ok((await state()).rewards['guide:115-0'])
    if (!mobile) {
      await editor.fill('print("合计", 12 + 12)')
      await choose('运行当前代码')
      assert.equal((await output.innerText()).trim(), '合计 24')
      await choose('恢复第一行代码')
      assert.equal(await editor.inputValue(), lessons[0].code)
      await choose('运行当前代码')
      assert.equal((await output.innerText()).trim(), 'Hello, World!')
    }
    await choose('接下来，认识列表')
    await step(1)
    await expr('a = [5, 12, 8, 10]')
    assert.equal(await lesson.locator('.miniIndex').count(), 0)
    await mistake(item(2, 12), /第\s*2\s*个/)
    await solve(item(3, 8), 'a[2] → 8')
    assert.deepEqual(await lesson.locator('.miniIndex').allTextContents(), ['0', '1', '2', '3'])
    await snap('list')

    await next(2)
    await mistake(item(1, 5), /下标是\s*0/)
    await solve(item(2, 12), 'a[1] → 12')
    await next(3)
    await mistake('4 项', /两个\s*12/)
    await solve('5 项', 'len(a) → 5')

    await next(4)
    await snap('table')
    await choose(cell(2, 2, 7))
    await mistake(cell(2, 3, 19), /第\s*3\s*列/)
    await choose(cell(2, 2, 7))
    await expr('第二列 1 / 3')
    await choose(cell(3, 2, 9))
    await expr('第二列 2 / 3')
    await solve(cell(1, 2, 12), '[12, 7, 9]')
    assert.equal(await picked(), 3)
    await snap('column')
    await next(5)
    const rowLabels = lesson.locator('.rowLabel')
    const colLabels = lesson.locator('.colLabel')
    assert.deepEqual(await rowLabels.allTextContents(), ['1', '2', '3'])
    assert.deepEqual(await colLabels.allTextContents(), ['1', '2', '3', '4'])
    await mistake(cell(3, 2, 9), /第\s*3\s*行、第\s*2\s*列/)
    await solve(cell(2, 3, 19), 'table[1][2] → 19')
    await expr('Python 下标 · 从 0 开始')
    assert.deepEqual(await rowLabels.allTextContents(), ['0', '1', '2'])
    assert.deepEqual(await colLabels.allTextContents(), ['0', '1', '2', '3'])
    await snap('phone', 390)

    await next(6)
    await expr('总和 = 0')
    await mistake(item(1, 5), /比\s*10\s*小/)
    await choose(item(5, 12))
    await mistake(item(4, 10), /等于\s*10/)
    await expr('0 + 12 = 12')
    await solve(item(2, 12), '12 + 12 = 24')
    assert.equal(await picked(), 2)
    await choose('继续学 Python')
    await guideStep(1)
    assert.equal((await state()).records[115].passed, undefined)
    assert.deepEqual(errors, [])
    console.log(
      'PASS first lesson, real Python, six activities, retry feedback, guide handoff at ' + width + 'px',
    )
  } finally {
    await ctx.close()
  }
}

try {
  await first(1360, 900)
  await first(390, 844)
  await first(320, 640)
} finally {
  await browser.close()
}
