// From the project root: SITE=https://owner.github.io/repo/ node tests/pages-smoke.mjs
// All program execution and learning data stay inside a fresh, disposable browser context.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import assert from 'node:assert/strict'

const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const cache = join(homedir(), 'Library', 'Caches', 'ms-playwright')
const shells = existsSync(cache)
  ? readdirSync(cache)
      .sort()
      .reverse()
      .map((entry) =>
        join(cache, entry, 'chrome-headless-shell-mac-' + process.arch, 'chrome-headless-shell'),
      )
  : []
const executablePath =
  process.env.CHROME_PATH ||
  [
    chromium.executablePath(),
    ...shells,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].find(existsSync)
const url = new URL(process.env.SITE || 'http://127.0.0.1:4173/')
assert.match(url.protocol, /^https?:$/)
if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) url.pathname += '/'
url.searchParams.set('lang', 'zh-CN')
url.hash = 'p/509/studio'
const browser = await chromium.launch({ executablePath })
const errors = []
const files = new Map()
const workers = new Set()
try {
  const context = await browser.newContext({
    viewport: { width: 1360, height: 940 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('worker', (worker) => workers.add(worker.url()))
  context.on('response', (response) => {
    const location = new URL(response.url())
    if (response.status() >= 400) errors.push(location.pathname + ' HTTP ' + response.status())
    if (response.ok()) {
      files.set(response.url(), response.headers()['content-type'] || '')
    }
  })
  const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 60000 })
  assert.ok(response?.ok(), 'Site returned HTTP ' + response?.status())
  const base = new URL('.', page.url())
  console.log('Site', base.href, response.status())
  await page.locator('.pick-orange').first().click()
  assert.match(await page.locator('.waves-fig figcaption').innerText(), /下一分钟会变坏/)
  await page.locator('.controls [aria-label="下一帧"]').click()
  const selector = page.locator('.bigplay .quickLanguage select')
  for (const [lang, expected] of [
    ['zh-CN', /第 1 分钟/],
    ['zh-TW', /分鐘/],
    ['ja', /1\s*分/],
    ['en', /Minute 1/],
  ]) {
    await selector.selectOption(lang)
    await page.waitForFunction((id) => document.documentElement.lang === id, lang)
    const frame = await page.locator('.explain b').innerText()
    assert.match(frame, expected)
    assert.equal(await page.locator('.controls input').inputValue(), '1')
    console.log(lang, frame)
  }
  // Drop the language query to check persistence after a fresh HTML navigation.
  const exercise = new URL('#p/115/problem', base)
  await page.goto(exercise.href, { waitUntil: 'domcontentloaded', timeout: 60000 })
  const editor = page.locator('.cm-content')
  await editor.click()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('def solve(data_list):\n    return sum(x for x in data_list if x > 10)')
  await page.getByText('Submit', { exact: true }).click()
  const result = page.locator('.resulttitle .good')
  await result.waitFor({ timeout: 65000 })
  assert.match(await result.innerText(), /8\s*\/\s*8/)
  console.log('HWC115', await result.innerText())
  assert.ok(workers.has(new URL('compute.js', base).href), 'Missing dedicated Python worker')
  for (const path of [
    'compute.js',
    'pyodide/pyodide.mjs',
    'pyodide/pyodide.asm.wasm',
    'pyodide/python_stdlib.zip',
    'runner_core.py',
  ]) {
    const address = new URL(path, base).href
    const type = files.get(address)
    assert.notEqual(type, undefined, 'Missing 2xx network response at ' + address)
    if (path.endsWith('.wasm')) assert.match(type, /^application\/wasm\b/i)
    if (path.endsWith('js')) assert.match(type, /javascript|ecmascript/i)
    console.log('2xx', path, type)
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS orange prediction, four languages, persisted preference, 8/8, local Web Worker + WebAssembly',
  )
} catch (err) {
  console.error({ errors, workers: [...workers], loaded: [...files.keys()].map((s) => new URL(s).pathname) })
  throw err
} finally {
  await browser.close()
}
