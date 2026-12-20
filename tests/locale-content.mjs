import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { createLookup } from '../site/i18n.js'
import { extraLessons, extraGoals, extras } from '../site/extraPractice.js'
import { questions } from '../site/checks/index.js'
import { ladders } from '../site/ladders/index.js'
import basic from '../site/goals/basic.js'
import middle from '../site/goals/middle.js'
import upper from '../site/goals/upper.js'
import a from '../site/lessons/one.js'
import b from '../site/lessons/two.js'
import c from '../site/lessons/three.js'
import d from '../site/lessons/advanced.js'
import db from '../site/bank.json' with { type: 'json' }
import paths from '../site/paths.js'
import guide from '../site/guide.js'
const dir = new URL('../site/locales/', import.meta.url)
const dictionaries = await Promise.all(
  readdirSync(dir)
    .filter((x) => x.endsWith('.js'))
    .sort()
    .map((name) => import(new URL(name, dir)).then((m) => m.default)),
)
const lookup = createLookup(dictionaries)
const lessons = { ...a, ...b, ...c, ...d, ...extraLessons }
const goals = { ...basic, ...middle, ...upper, ...extraGoals }
const strings = new Set()
const han = /[\u3400-\u9fff]/
function collect(data) {
  if (data && typeof data === 'object') Object.values(data).forEach(collect)
  if (typeof data === 'string' && han.test(data)) strings.add(data)
}
let frames = 0
for (const p of [...db.problems, ...extras]) {
  collect([p.title, p.desc, p.hints, p.method, p.question, p.tags, p.topics, goals[p.n]])
  for (let v = 0; v <= 1; v++) {
    const lesson = lessons[p.n](v)
    collect([lesson.idea, lesson.trap, lesson.cost, lesson.answer])
    for (const frame of lesson.frames) {
      frames++
      collect([frame.title, frame.text, frame.rows.map(({ label, cells, marks }) => [label, cells, marks])])
    }
  }
}
collect([questions, ladders, paths, guide.map(({ code, output, ...text }) => text)])
const errors = []
for (const source of strings) {
  for (const language of ['en', 'ja']) {
    const value = lookup(source, language)
    if (!value?.trim() || /\{\d+\}/.test(value) || (language === 'en' && han.test(value)))
      errors.push([language, source, value])
  }
}
assert.equal(errors.length, 0, JSON.stringify(errors.slice(0, 12)))
console.log(
  'PASS',
  strings.size,
  'unique strings in English and Japanese across',
  frames,
  'lesson frames, problems, hints, quizzes and courses',
)
