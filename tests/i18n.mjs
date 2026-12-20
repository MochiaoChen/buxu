import bank from '../site/bank.json' with { type: 'json' }
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { writeFileSync, existsSync, readdirSync } from 'node:fs'
const dir = homedir() + '/Library/Caches/ms-playwright'
const executablePath =
  process.env.CHROME_PATH ||
  (existsSync(dir)
    ? readdirSync(dir)
        .reverse()
        .map((n) => dir + '/' + n + '/chrome-headless-shell-mac-' + process.arch + '/chrome-headless-shell')
        .find(existsSync)
    : undefined)
const base = process.env.SITE || 'http://127.0.0.1:4173/'
const b = await chromium.launch({ executablePath })
const W = Number(process.env.W || 390)
const p = await b.newPage({
  viewport: { width: W, height: W < 760 ? 844 : 960 },
  isMobile: W < 760,
  hasTouch: W < 760,
  reducedMotion: 'reduce',
})
p.setDefaultTimeout(9500)
const errors = [],
  over = [],
  leftovers = {}
p.on('pageerror', (e) => errors.push(e.message))
const go = async (hash, sel = 'main') => {
  await p.goto(base + '#' + hash)
  await p.locator(sel).first().waitFor()
  await p.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
}
async function switchTo(lang) {
  const compact = p.locator('.bigplay .quickLanguage select')
  if (await compact.count()) {
    await compact.selectOption(lang)
    await p.waitForFunction((id) => document.documentElement.lang === id, lang)
    return
  }
  await p.locator('button:has(.lucide-sun-moon):visible').first().click()
  await p.locator('dialog[open] .languageChoice select').selectOption(lang)
  await p.waitForFunction((id) => document.documentElement.lang === id, lang)
  await p.locator('dialog[open] .ico').first().click()
}
async function check(route, lang) {
  const { w, words, off } = await p.evaluate(() => {
    const d = document.documentElement,
      words = [],
      off = []
    const walker = document.createTreeWalker(
      document.querySelector('.bigplay') || document.body,
      NodeFilter.SHOW_TEXT,
    )
    while (walker.nextNode()) {
      const node = walker.currentNode,
        el = node.parentElement
      if (
        !el ||
        !node.textContent.trim() ||
        el.closest('style,script,pre,.cm-editor,code,.source,textarea,option,[translate=no]') ||
        el.getBoundingClientRect().width < 2
      )
        continue
      if (/[\u3400-\u9fff]/.test(node.textContent)) words.push(node.textContent.trim())
      const r = el.getBoundingClientRect()
      if (r.right > innerWidth + 5 && !el.closest('.tabs,.table,.scrollable,pre,svg,.cm-editor'))
        off.push(el.textContent.trim().slice(0, 32))
    }
    return { w: d.scrollWidth - innerWidth, words, off }
  })
  if (w > 2 || off.length > 0) over.push([lang, route, w, [...new Set(off)].slice(0, 4)])
  if (lang === 'en' && words.length) leftovers[route] = [...new Set(words)].slice(0, 60)
}
try {
  await go('home', '.orbit')
  await go('p/509/learn', '.visualStage .pick-orange')
  await p.locator('.pick-orange').first().click()
  assert.match(await p.locator('.waves-fig figcaption').textContent(), /下一分钟会变坏/)
  await p.locator('.controls .round').click()
  await p.locator('.pick-orange').nth(1).click()
  await p.getByLabel('播放', { exact: true }).waitFor()
  assert.match(await p.locator('.waves-fig figcaption').textContent(), /还是新鲜/)
  await p.locator('.controls [aria-label="下一帧"]').click()
  await p.locator('.pick-orange').first().click()
  assert.match(await p.locator('.waves-fig figcaption').textContent(), /两边/)
  for (const [lang, phrase] of [
    ['en', 'Minute 1'],
    ['ja', '1'],
    ['zh-TW', '分鐘'],
    ['zh-CN', '第 1 分钟'],
  ]) {
    await switchTo(lang)
    assert.ok(
      (await p.locator('.explain b').innerText()).includes(phrase),
      lang + ': ' + (await p.locator('.explain b').innerText()),
    )
    assert.equal(await p.locator('.controls input').inputValue(), '1')
  }
  for (const lang of ['en', 'ja', 'zh-TW']) {
    await switchTo(lang)
    await p.reload()
    await p.locator('.visualStage').waitFor()
    assert.equal(await p.locator('html').getAttribute('lang'), lang)
    const routes = [
      'home',
      'courses',
      'courses/0',
      'bank',
      'review',
      'progress',
      'data',
      'exam',
      'check/0',
      'p/115/start',
      'p/115/list',
      'p/115/guide',
      'p/115/problem',
      'p/115/answer',
      'p/121/studio',
      'p/418/learn',
      'p/509/learn',
      'p/515/studio',
      'p/502/studio',
      'p/410/learn',
      'p/632/studio',
      'p/115/path0',
    ]
    for (const hash of routes) {
      const ready = /learn|studio|path0/.test(hash)
        ? '.visualStage'
        : hash.endsWith('guide')
          ? '.reader h2'
          : hash.endsWith('problem')
            ? '.md'
            : hash.endsWith('answer')
              ? '.source'
              : hash.includes('check')
                ? '.checkOptions'
                : hash.includes('start') || hash.includes('list')
                  ? '.firstLesson'
                  : 'main'
      await go(hash, ready)
      await check(hash, lang)
      if (hash === 'bank' && lang === 'en') {
        await p.locator('input[type=search]').fill('orange')
        await p.locator('.item a[href="#p/509/learn"]').waitFor()
      }
    }
  }
  if (W > 760) {
    await switchTo('en')
    await go('p/115/problem', '.cm-content')
    const editor = p.locator('.cm-content')
    await editor.click()
    await p.keyboard.press('ControlOrMeta+a')
    const code = '# 保留原文 · テスト · 123\n' + bank.problems.find((x) => x.n === 115).ref
    await p.keyboard.insertText(code)
    for (const [lang, label] of [
      ['ja', 'Python エディター'],
      ['zh-TW', 'Python'],
      ['en', 'Python editor'],
    ]) {
      await switchTo(lang)
      assert.equal((await editor.locator('.cm-line').allTextContents()).join('\n'), code)
      assert.ok((await editor.getAttribute('aria-label')).includes(label))
    }
    await p.getByText('Submit', { exact: true }).click()
    const passed = p.locator('.resulttitle .good')
    await passed.waitFor({ timeout: 40000 })
    assert.match(await passed.innerText(), /8\s*\/\s*8/)
    await check('submission', 'en')
    await switchTo('ja')
    assert.match(await passed.innerText(), /8\s*\/\s*8/)
    assert.equal(
      await p.evaluate(() => JSON.parse(localStorage.getItem('buxu.v1')).records[115].passed),
      true,
    )
  }
  assert.deepEqual(leftovers, {})
  assert.deepEqual(errors, [])
  assert.deepEqual(
    over.filter((x) => x[2] > 2),
    [],
  )
} finally {
  console.log(JSON.stringify({ errors, over, missing: Object.keys(leftovers) }))
  if (process.env.LOG) writeFileSync(process.env.LOG, JSON.stringify({ errors, over, leftovers }, null, 2))
  await b.close()
}
