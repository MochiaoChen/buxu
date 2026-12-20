import { summary, credit, offset } from '../site/rewards.js'
import assert from 'node:assert/strict'
const l = {},
  today = '2026-12-31'
assert.equal(credit(l, today), 2)
assert.equal(credit(l, today, ['guide:115-0', 'guide:115-0']), 5)
assert.equal(credit(l, today, ['pass:115', 'solo:115']), 20)
assert.equal(credit(l, today, ['pass:115', 'solo:115']), 0)
assert.equal(summary(l, today).total, 27)
assert.equal(summary(l, today).milestones.filter((x) => x.done).length, 2)
assert.equal(offset(today, 1), '2027-01-01')
assert.equal(offset('2024-03-01', -1), '2024-02-29')
for (let i = 1; i < 7; i++) credit(l, offset(today, i))
assert.equal(summary(l, offset(today, 7)).streak, 7)
assert.equal(summary(l, offset(today, 8)).streak, 0)
credit(l, offset(today, 8))
assert.equal(summary(l, offset(today, 8)).longest, 7)
assert.equal(summary(l, offset(today, 8)).streak, 1)
assert.equal(summary(l, offset(today, 8)).milestones.filter((x) => x.done).length, 3)
console.log('PASS one-time credits, streaks, historical achievements, year and leap-day transitions')
