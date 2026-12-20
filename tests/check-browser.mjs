// Run with SITE=http://127.0.0.1:5198/ node tests/check-browser.mjs or against preview.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import { questions } from '../site/checks/index.js'
import { attempt } from '../site/checks/queue.js'

const dir = homedir() + '/Library/Caches/ms-playwright'
const exe =
  process.env.CHROME_PATH ||
  (existsSync(dir)
    ? readdirSync(dir)
        .reverse()
        .map((n) => dir + '/' + n + '/chrome-headless-shell-mac-' + process.arch + '/chrome-headless-shell')
        .find(existsSync)
    : undefined)
const url = (process.env.SITE || 'http://127.0.0.1:4173/').split('#')[0]
const browser = await chromium.launch({ executablePath: exe })
const errors = []
const read = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1')))
async function open(mobile) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 360, height: 740 } : { width: 1360, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    timezoneId: 'Asia/Shanghai',
  })
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  return p
}
async function question(p, q) {
  await p.getByRole('heading', { level: 1, name: q.prompt, exact: true }).waitFor()
  const options = await p.locator('.checkOptions button span').allTextContents()
  assert.deepEqual(options.toSorted(), q.choices.map(([s]) => s).sort())
  return options.indexOf(q.choices[q.answer][0])
}
async function lab(p, click) {
  const counter = p.locator('.ruleLab')
  await click(counter.locator('summary'))
  const input = (n) => counter.getByRole('button', { name: '输入 ' + n, exact: true })
  const output = () => counter.locator('.rlOutput strong').allTextContents()
  assert.deepEqual(await output(), ['Fizz', 'Fizz'])
  await click(input(15))
  assert.deepEqual(await output(), ['Fizz', 'FizzBuzz'])
  await click(counter.locator('[data-rule="five"]'))
  assert.deepEqual(await output(), ['Buzz', 'FizzBuzz'])
  await click(counter.locator('[data-rule="both"]'))
  assert.deepEqual(await output(), ['FizzBuzz', 'FizzBuzz'])
  await click(input(30))
  assert.deepEqual(await output(), ['FizzBuzz', 'FizzBuzz'])
  await click(input(10))
  assert.deepEqual(await output(), ['Buzz', 'Buzz'])
  await click(input(7))
  assert.deepEqual(await output(), ['7', '7'])
  await click(counter.locator('.rlReset'))
  assert.deepEqual(await output(), ['Fizz', 'Fizz'])
  assert.equal(await counter.locator('[data-rule][aria-disabled="false"]').count(), 0)
}
async function desktop() {
  const p = await open(false)
  const key = (s) => p.keyboard.press(String(s))
  const primary = p.locator('.recapActions .primary')
  const options = p.locator('.checkOptions button')
  const [first, second] = questions[0]
  await p.clock.install({ time: new Date('2026-03-07T15:58:00Z') })
  await p.goto(url + '#courses')
  await p.locator('.topic a.checkStart').first().waitFor({ state: 'attached' })
  assert.equal(await p.locator('.topic a.checkStart').count(), 38)
  await p.locator('a[href="#check"]').click()
  const mixed = []
  for (let i = 0; i < 6; i++) {
    if (i === 3) await p.getByRole('button', { name: '换三题' }).click()
    mixed.push(await p.locator('#checkPrompt').innerText())
    await p.locator('.checkSkip').click()
  }
  assert.equal(new Set(mixed).size, 6)
  assert.deepEqual((await read(p))?.checks || {}, {})
  await p.goto(url + '#check/0')
  const index = await question(p, first)
  await p.waitForFunction(() => document.activeElement.id === 'checkPrompt')
  await p.locator('.side [aria-label="外观与字号"]').click()
  await key(2)
  assert.equal(await p.locator('.checkFeedback').count(), 0)
  await key('Escape')
  await p.locator('.checkpoint header a').focus()
  await key(1)
  assert.equal(await p.locator('.checkFeedback').count(), 0)
  await key('Tab')
  assert.ok(await options.first().evaluate((b) => b === document.activeElement))
  const wrong = (index + 1) % 3
  await key(wrong + 1)
  await p.locator('.checkWrong').waitFor()
  assert.ok(
    (await p.locator('[aria-live="polite"] .checkFeedback').innerText()).includes(first.choices[wrong][1]),
  )
  await key(wrong + 1)
  await key(index + 1)
  await p.locator('.checkRight').waitFor()
  assert.equal((await read(p)).checks['0-0'].rounds, 1)
  assert.equal((await read(p)).checks['0-0'].first, 0)
  await key('Enter')
  await key(1 + (await question(p, second)))
  await key('Enter')
  await p.locator('.checkRecap').waitFor()
  assert.ok((await p.locator('.reviewLines summary').first().innerText()).includes('已改对'))
  assert.equal(await primary.getAttribute('href'), '#p/115/path0')
  await lab(p, (el) => el.click())
  await p.getByRole('button', { name: '再练一次' }).click()
  const rotated = await question(p, first)
  assert.notEqual(rotated, index)
  await key(rotated + 1)
  await key('Enter')
  await p.locator('.checkSkip').click()
  const before = await read(p)
  assert.equal(before.checks['0-0'].rounds, 2)
  assert.equal(before.checks['0-0'].first, 1)
  assert.ok(before.checks['0-0'].missed)
  assert.deepEqual(before.records, {})
  assert.deepEqual(before.days, {})
  await p.goto(url + '#review')
  await p
    .locator('a[href="#check/review"]')
    .getByText(/明天复习/)
    .waitFor()
  await p.clock.fastForward(130000)
  await p
    .locator('a[href="#check/review"]')
    .getByText(/今天复习 1 题/)
    .click()
  await question(p, first)
  await p.locator('.checkSkip').click()
  await primary.getByText(/再练跳过的 1 题/).click()
  await key(1 + (await question(p, first)))
  await key('Enter')
  await p.locator('.checkRecap').waitFor()
  assert.equal((await read(p)).checks['0-0'].missed, 0)
  await p.goto(url + '#review')
  await p.locator('.filters').waitFor()
  assert.equal(await p.locator('a[href="#check/review"]').count(), 0)
  console.log('PASS mixed skip/rotation, keyboard and dialog focus, counterexample, midnight and recall')

  await p.goto(url + '#data')
  const download = p.waitForEvent('download')
  await p.getByRole('button', { name: '导出进度' }).click()
  const stream = await (await download).createReadStream()
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  const exported = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  assert.deepEqual(exported.checks, (await read(p)).checks)
  const load = (s) =>
    p.locator('input[type="file"]').setInputFiles({
      name: 'study.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(s)),
    })
  await load({ ...exported, checks: { '0-0': { rounds: -1 } } })
  await p.getByRole('alert').waitFor()
  assert.deepEqual(await read(p), exported)
  const restored = {
    ...exported,
    checks: {},
    last: 126,
    records: {
      126: { tab: 'path0', code: 'draft', attempts: 1, wrong: true, misses: 1, due: 1, when: 1 },
    },
  }
  const previous = Date.parse('2026-03-07T00:00:00Z')
  for (const [i, id] of ['0-0', '0-1', '1-0', '1-1'].entries())
    attempt(restored.checks, id, false, previous + i)
  await load(restored)
  await p.getByText(/4 道随手练/).waitFor()
  await Promise.all([p.waitForEvent('load'), p.getByRole('button', { name: '确认导入' }).click()])
  assert.deepEqual((await read(p)).checks, restored.checks)
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1.previous'))), exported)
  await p.goto(url + '#home')
  assert.equal(await p.locator('.hero .primary').getAttribute('href'), '#p/126/path0')
  await p.goto(url + '#review')
  assert.equal(await p.locator('.rowitem').getAttribute('href'), '#p/126/path0')
  await p.locator('a[href="#check/review"]').click()
  for (const q of [first, second, questions[1][0]]) {
    await question(p, q)
    await p.locator('.checkSkip').click()
  }
  await primary.click()
  const last = questions[1][1]
  await key(1 + (await question(p, last)))
  await key('Enter')
  await primary.getByText(/再练跳过的 3 题/).click()
  await question(p, first)
  const after = await read(p)
  assert.equal(after.checks['1-1'].missed, 0)
  assert.deepEqual(after.checks['0-0'], restored.checks['0-0'])
  assert.deepEqual(after.records, restored.records)
  await p.goto(url + '#data')
  const now = await p.evaluate(() => Date.now())
  const sameDay = { ...restored, checks: {} }
  for (const [i, id] of ['0-0', '0-1', '1-0', '1-1'].entries())
    attempt(sameDay.checks, id, false, now - 4 + i)
  await load(sameDay)
  await Promise.all([p.waitForEvent('load'), p.getByRole('button', { name: '确认导入' }).click()])
  await p.goto(url + '#check/review')
  for (let i = 0; i < 3; i++) await p.locator('.checkSkip').click()
  await primary.getByText(/再看 1 道错题/).click()
  await question(p, last)
  assert.deepEqual((await read(p)).checks, sameDay.checks)
  console.log('PASS backup, invalid import, restore, homepage/failed path and four due checks')
  await p.close()
}
async function mobile() {
  const p = await open(true)
  const fits = async () => {
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), p.url())
  }
  await p.goto(url + '#check/0')
  await p.locator('.top [aria-label="外观与字号"]').tap()
  await p.getByRole('button', { name: '大号' }).tap()
  await p.getByRole('button', { name: '关闭外观' }).tap()
  for (const [group, qs] of Object.entries(questions)) {
    if (group !== '0') await p.goto(url + '#check/' + group)
    for (const q of qs) {
      const correct = await question(p, q)
      await fits()
      const button = p.locator('.checkOptions button')
      if (group === '0') {
        await button.nth((correct + 1) % 3).tap()
        await p.locator('.checkWrong').waitFor()
      }
      await button.nth(correct).tap()
      await p.locator('.checkRight').waitFor()
      await fits()
      await p.locator('.checkNext').tap()
    }
    await p.locator('.checkRecap').waitFor()
    await fits()
    if (group === '0') {
      await lab(p, (el) => el.tap())
      await fits()
    }
  }
  assert.equal(Object.keys((await read(p)).checks).length, 76)
  await p.locator('.checkpoint header a').tap()
  await p.locator('.topic[open] a[href="#check/37"]').waitFor()
  console.log('PASS phone with large text, 76 prompts, touch answers, counterexample and topic return')
  await p.close()
}
try {
  await desktop()
  await mobile()
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
