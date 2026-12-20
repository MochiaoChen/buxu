// Run against the production build served locally. This script uses only a fresh browser profile.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { existsSync, readdirSync } from 'node:fs'
import bank from '../site/bank.json' with { type: 'json' }
import { extras, extraLessons } from '../site/extraPractice.js'
import { ladders } from '../site/ladders/index.js'
const map = Object.fromEntries([...bank.problems, ...extras].map((p) => [p.n, p]))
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
const state = () => a.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1')))
const snap = (name) => process.env.SHOTS && a.screenshot({ path: process.env.SHOTS + '/path-' + name + '.png' })
async function checkPage(n, group) {
  await a.waitForURL((u) => u.hash === '#p/' + n + '/path' + group)
  await a.locator('.reader h2').getByText(map[n].title, { exact: true }).waitFor()
}
async function submit(n) {
  await a.locator('.cm-content').click()
  await a.keyboard.press('ControlOrMeta+a')
  await a.keyboard.insertText(map[n].ref)
  await t('提交').click()
  await a.locator('.resulttitle .good').waitFor({ timeout: 48000 })
  const record = (await state()).records[n]
  assert.equal(record.passed, true)
  return record
}
async function sampling(n) {
  const svg = a.locator('.diagram svg[role=img]')
  await svg.waitFor()
  const slider = a.getByLabel('步骤', { exact: true })
  for (const variant of [0, 1]) {
    if (variant) await t('样例 A').click()
    const frames = extraLessons[n](variant).frames
    const current = async (f) => {
      const label = await svg.getAttribute('aria-label')
      assert.ok(
        label.includes(f.hits.length + ' 个点') && label.endsWith(' ' + (f.current + 1) + ' 个点'),
        label,
      )
    }
    await current(frames[0])
    await slider.press('ArrowRight')
    await current(frames[1])
    if (!variant) await snap(String(n))
    await slider.press('End')
    await current(frames.at(-1))
    await slider.press('Home')
    await current(frames[0])
  }
}
try {
  await a.goto(url + '#courses')
  const groups = a.locator('.topic .stepRows')
  await groups.first().waitFor({ state: 'attached' })
  const hrefs = await groups.evaluateAll((rows) =>
    rows.map((row) => [...row.querySelectorAll('a')].map((link) => link.getAttribute('href'))),
  )
  assert.equal(hrefs.length, 38)
  for (const [i, links] of hrefs.entries()) {
    assert.equal(new Set(links).size, 3)
    assert.equal(ladders[i].ids.length, 3)
    assert.deepEqual(
      links,
      ladders[i].ids.map((n) => '#p/' + n + '/path' + i),
    )
    assert.ok(ladders[i].ids.every((n) => map[n]))
  }
  console.log('PASS 38 topic groups, 114 practice links')
  await a.locator('.topic > summary').first().click()
  await groups.first().locator('a').first().click()
  await checkPage(115, 0)
  await a.locator('.diagram').waitFor()
  assert.equal(await a.locator('.worked p').innerText(), ladders[0].example)
  await snap('example')
  await a.locator('.worked a').click()
  await checkPage(126, 0)
  assert.ok(!(await state()).records[126]?.help)
  await a.locator('.bridge summary').click()
  await a.waitForFunction(() => JSON.parse(localStorage.getItem('buxu.v1')).records[126]?.help === true)
  assert.equal(await a.locator('.bridge p').innerText(), ladders[0].bridge)
  await snap('bridge')
  const helped = await submit(126)
  assert.equal(helped.assisted, true)
  assert.equal(helped.firstSolo, false)
  await a.locator('.nextPlan a[href="#p/113/path0"]').click()
  await checkPage(113, 0)
  await t('需要帮助').waitFor()
  assert.equal(await a.locator('.hints, .bridge, .transfer, .diagram').count(), 0)
  assert.equal(await a.locator('.tabs').getByText('题解', { exact: true }).count(), 0)
  assert.equal(await a.locator('.tabs').getByText('动画讲解', { exact: true }).count(), 0)
  await snap('independent')
  const independent = await submit(113)
  assert.equal(independent.firstSolo, true)
  assert.equal(independent.assisted, false)
  assert.equal(await a.locator('.transfer p').innerText(), ladders[0].transfer)
  const text = '15 同时满足两条规则，要先检查两者都满足的情况。'
  await a.getByLabel('解题复盘').fill(text)
  await snap('transfer')
  await a.reload()
  await checkPage(113, 0)
  const { records } = await state()
  assert.equal(records[113].firstSolo, true)
  assert.equal(records[113].reflection, text)
  assert.equal(records[126].firstSolo, false)
  assert.equal(records[126].assisted, true)
  console.log('PASS example, hint, real submissions, independent transfer, reflection after refresh')
  await a.locator('.cm-content').waitFor()
  await submit(113)
  assert.equal(await a.locator('.transfer b').innerText(), '重写通过')
  await a.goto(url + '#p/701/path37')
  await checkPage(701, 37)
  await sampling(701)
  await a.locator('.worked a').click()
  await checkPage(702, 37)
  await a.locator('.tabs').getByText('动画讲解', { exact: true }).click()
  await sampling(702)
  assert.deepEqual(errors, [])
  console.log('PASS 701 and 702 sampling diagrams, both examples and reverse playback')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
