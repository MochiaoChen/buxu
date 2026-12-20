// Check every real lesson and every frame in a disposable browser profile.
import { chromium } from 'playwright'
import { homedir } from 'node:os'
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import one from '../site/lessons/one.js'
import two from '../site/lessons/two.js'
import three from '../site/lessons/three.js'
import adv from '../site/lessons/advanced.js'
import { extraLessons } from '../site/extraPractice.js'
const dir = homedir() + '/Library/Caches/ms-playwright'
const executablePath =
  process.env.CHROME_PATH ||
  (existsSync(dir)
    ? readdirSync(dir)
        .reverse()
        .map((n) => dir + '/' + n + '/chrome-headless-shell-mac-' + process.arch + '/chrome-headless-shell')
        .find(existsSync)
    : undefined)
const lessons = { ...one, ...two, ...three, ...adv, ...extraLessons }
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(lessons)
const language = process.env.LANGUAGE || 'zh-CN'
const base = (process.env.SITE || 'http://127.0.0.1:4173/') + '?lang=' + language
const width = Number(process.env.W || 390),
  height = width < 760 ? 844 : 900
const browser = await chromium.launch({ executablePath })
const page = await browser.newPage({
  viewport: { width, height },
  isMobile: width < 760,
  hasTouch: width < 760,
  reducedMotion: 'reduce',
})
const errors = [],
  report = []
page.on('pageerror', (e) => errors.push(e.message))
page.setDefaultTimeout(6500)
const mode = process.env.MODE || 'studio'
try {
  for (let n of ids) {
    await page.goto(base + '#p/' + n + '/' + mode)
    await page.locator('[data-algo="' + n + '"] .diagram .explain b').waitFor()
    const titles = [0, 1].map((v) => lessons[n](v).frames.map((f) => f.title))
    const data = await page.evaluate(
      async ({ titles, n }) => {
        const get = (s) => document.querySelector('.theatre ' + s)
        const language = document.documentElement.lang
        const untranslated = new Set()
        const pause = () => new Promise((ok) => requestAnimationFrame(ok))
        const issues = {},
          controls = [],
          clipped = []
        await document.fonts.ready
        const issue = (key, f) => {
          issues[key] ??= f
        }
        let frames = 0
        for (const v of [0, 1]) {
          if (v) get('.playerHead .textLink').click()
          await pause()
          const slider = get('input[type=range]')
          if (Number(slider.max) + 1 !== titles[v].length) throw Error(n + ': missing frames')
          const tops = []
          for (let i = 0; i < titles[v].length; i++) {
            if (i !== 0) {
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, String(i))
              slider.dispatchEvent(new Event('input', { bubbles: true }))
              await Promise.resolve()
            }
            const id = (v ? 'B' : 'A') + (i + 1)
            if (language !== 'zh-CN' && Number(slider.value) !== i) await pause()
            if (language === 'zh-CN' && get('.explain b').textContent !== titles[v][i]) {
              await pause()
              if (get('.explain b').textContent !== titles[v][i]) throw Error(n + ': wrong step ' + id)
            }
            const stage = get('.visualStage')
            if (language === 'en') {
              const w = document.createTreeWalker(get('.studio').parentElement, NodeFilter.SHOW_TEXT)
              while (w.nextNode()) {
                const node = w.currentNode
                if (node.parentElement.closest('.afterLesson,code,pre,.source,[translate=no]')) continue
                if (/[\u3400-\u9fff]/.test(node.textContent)) untranslated.add(node.textContent.trim())
              }
            }
            if (!stage.firstElementChild || stage.firstElementChild.getBoundingClientRect().height < 1)
              issue('empty', id)
            if (
              document.documentElement.scrollWidth > innerWidth + 1 ||
              get('.diagram').scrollWidth > get('.diagram').clientWidth + 15
            )
              issue('overflow', id)
            const bounds = get('.controls').getBoundingClientRect()
            if (bounds.bottom > innerHeight + 1) clipped.push(Math.round(bounds.bottom - innerHeight))
            tops.push(Math.round(bounds.y))
            const lines = stage.querySelector('.lines')
            if (lines && lines.scrollWidth > lines.clientWidth + 1) issue('width', id)
            for (const r of stage.querySelectorAll('.track')) {
              let right = -10,
                markRight = -10
              for (const el of r.querySelectorAll('.cell')) {
                const number = el.firstChild.getBoundingClientRect(),
                  box = el.getBoundingClientRect()
                if (number.width > box.width + 1.5)
                  issue(
                    'size',
                    id + ' ' + el.innerText + ' ' + Math.ceil(number.width) + '/' + Math.floor(box.width),
                  )
                if (number.x < right + 1) issue('overlap', id)
                right = number.right
                const sub = el.querySelector('sub')?.getBoundingClientRect()
                if (sub) {
                  if (sub.x < markRight || sub.right > innerWidth - 3 || sub.left < 3)
                    issue('marks', id + ' ' + el.innerText)
                  markRight = sub.right
                }
              }
            }
            frames++
          }
          controls.push(Math.max(...tops) - Math.min(...tops))
        }
        return {
          n,
          frames,
          issues,
          missing: [...untranslated],
          drift: Math.max(...controls),
          clipped: Math.max(0, ...clipped),
        }
      },
      { titles, n },
    )
    report.push(data)
    if (report.length % 40 === 0) console.log('checked', report.length)
  }
  const problems = report.filter((r) => Object.keys(r.issues).length)
  console.log(
    JSON.stringify({
      width,
      language,
      missing: report.filter((r) => r.missing.length).map((r) => r.n),
      mode,
      lessons: report.length,
      frames: report.reduce((s, r) => s + r.frames, 0),
      drifting: report.filter((r) => r.drift > 24).map((r) => r.n + ':' + r.drift),
      below: report.filter((r) => r.clipped > 20).map((r) => r.n + ':' + r.clipped),
      issues: problems.map(({ n, issues }) => [n, issues]),
      errors,
    }),
  )
  if (process.env.LOG) writeFileSync(process.env.LOG, JSON.stringify(report, null, 2))
  assert.deepEqual(errors, [])
  assert.equal(problems.length, 0)
} finally {
  await browser.close()
}
