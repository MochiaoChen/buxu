import { extraLessons, extraGoals, extras } from '../site/extraPractice.js'
import { ladders, pathStep } from '../site/ladders/index.js'
import basic from '../site/goals/basic.js'
import middle from '../site/goals/middle.js'
import upper from '../site/goals/upper.js'
import a from '../site/lessons/one.js'
import b from '../site/lessons/two.js'
import c from '../site/lessons/three.js'
import d from '../site/lessons/advanced.js'
import db from '../site/bank.json' with { type: 'json' }
import assert from 'node:assert/strict'
let count = 0
const L = { ...a, ...b, ...c, ...d, ...extraLessons }
const goals = { ...basic, ...middle, ...upper, ...extraGoals }
db.problems.push(...extras)
assert.equal(Object.keys(ladders).length, 38)
for (const [i, x] of Object.entries(ladders)) {
  assert.equal(new Set(x.ids).size, 3)
  assert.ok(x.example && x.bridge && x.transfer)
  assert.ok(!(x.ids.includes(308) && x.ids.includes(324)))
  x.ids.forEach((n, index) => {
    assert.equal(pathStep('path' + i, n).pos, index)
    assert.ok(goals[n] && L[n])
  })
}
console.log('PASS 38 three-step courses, unique tasks per group and no duplicate LIS')
for (const p of db.problems) {
  assert.ok(goals[p.n]?.length > 5)
  let last
  for (let v of [0, 1]) {
    const { idea, cost, trap, answer, frames } = L[p.n](v)
    assert.ok(
      [idea, cost, trap, answer, p.question].every((x) => typeof x === 'string' && x.length),
      p.id,
    )
    assert.ok(frames.length >= 3, p.id)
    if (JSON.stringify(frames) === last) console.log('identical variant', p.n)
    last = JSON.stringify(frames)
    for (const f of frames) {
      assert.ok(f.title && f.text && f.rows?.length, p.id + ' ' + JSON.stringify(f))
      for (const r of f.rows) {
        assert.ok(r.cells.length && r.cells.every((x) => x !== undefined), p.id)
        for (const i of [...(r.hot || []), ...(r.done || []), ...Object.keys(r.marks || {})])
          assert.ok(i >= 0 && i < r.cells.length, p.id + ' ' + JSON.stringify(r))
      }
      assert.ok(f.line && p.ref.split('\n')[f.line - 1]?.trim(), p.id + ' ' + f.line)
      count++
    }
  }
}
console.log(db.problems.length, 'questions,', count, 'frames')
