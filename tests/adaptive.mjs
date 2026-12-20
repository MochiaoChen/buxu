import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { updateSkill, recommend, replay } from '../site/adaptive.js'

const { problems: all } = JSON.parse(readFileSync(new URL('../site/bank.json', import.meta.url), 'utf8'))
const byId = Object.fromEntries(all.map((p) => [p.n, p]))
const stamp = Date.UTC(2026, 10, 20)
let step = 0
function hit(state, n, kind = 'solo') {
  const before = JSON.stringify(state)
  const next = updateSkill(state, byId[n], {
    passed: kind !== 'miss',
    help: kind === 'help',
    now: stamp + 1000 * step++,
  })
  assert.equal(JSON.stringify(state), before, 'previous state mutated')
  assert.deepEqual(JSON.parse(JSON.stringify(next)), next, 'state must survive backup / restore')
  return next
}
function recommendFor(s, n, level = 0, related = [], records = {}) {
  const args = [s, all, records, n, related, level]
  const old = JSON.stringify(args)
  const result = recommend(...args)
  assert.deepEqual(recommend(...args), result)
  assert.equal(JSON.stringify(args), old)
  assert.ok(result.reason.length > 0 && !/undefined|NaN/.test(result.reason), result.reason)
  assert.ok(result.p && result.p.difficulty === result.level)
  assert.notEqual(result.p.n, n)
  return result
}
assert.equal(recommendFor(undefined, null).p.n, 115)
let s = hit(undefined, 115)
assert.equal(recommendFor(s, 115, 0, [126]).p.n, 126)
assert.equal(s.level, 1)
for (let i = 0; i < 8; i++) s = hit(s, 115)
assert.equal(s.level, 1)
s = hit(s, 126)
assert.equal(s.level, 2)
assert.equal(s.topics['列表'], 2)
assert.equal(recommendFor(s, 126).level, 2)
assert.match(recommendFor(s, 126).reason, /从 1 级升到 2 级/)
const warm = hit(hit(s, 101), 123)
assert.equal(warm.level, 2, 'do not promote on easier work')
s = hit(hit(s, 202), 205)
assert.equal(s.level, 3)
assert.equal(recommendFor(s, 205, 0, [323]).p.n, 323)
const reviewed = hit(hit(s, 205, 'miss'), 205, 'miss')
assert.equal(reviewed.level, 3, 'misses on completed exercises do not change the level')
assert.deepEqual(reviewed.topics, s.topics)
assert.equal(reviewed.run, s.run)
assert.equal(recommendFor(reviewed, 205).level, 1, 'a failed review can still suggest easier work')
assert.equal(hit(reviewed, 205).level, s.level)
s = hit(s, 323, 'miss')
assert.equal(s.level, 3)
s = hit(s, 323, 'miss')
assert.equal(s.level, 2)
assert.match(recommendFor(s, 323).reason, /连续 2 次/)
assert.ok(recommendFor(s, 323).p.topics.includes('双指针'))
for (let j = 0; j < 5; j++) s = hit(s, 323, 'miss')
assert.equal(s.level, 2, 'one unresolved question cannot cause a cascade')
const aided = hit(hit(s, 225, 'help'), 203, 'help')
assert.equal(aided.level, 1)
assert.equal(recommendFor(aided, 203).level, 1)
assert.match(recommendFor(aided, 203).reason, /提示/)
assert.equal(hit(hit(aided, 225), 203).level, 1, 'do not count immediate assisted replays')
const lis = hit(hit(undefined, 308), 324)
assert.equal(lis.level, 1)
assert.notEqual(recommendFor(lis, 324, 3, [308]).p.n, 308)
assert.notEqual(recommendFor(lis, 308, 3, [324]).p.n, 324)
const previous = hit(hit(undefined, 115), 126)
assert.ok(![115, 126].includes(recommendFor(previous, 101, 1, [115, 126]).p.n))
assert.equal(recommendFor({ level: 4, topics: { 哈希表: 3 } }, 201).level, 3)
assert.equal(recommendFor({ level: 4, topics: { 哈希表: 5 } }, 201).level, 5)
for (const manual of [1, 2, 3, 4, 5, 6]) {
  assert.equal(recommendFor(aided, 203, manual).level, manual)
  assert.equal(recommendFor(undefined, null, manual).level, manual)
}
const oldRecords = {
  115: { passed: true, attempts: 1, when: 1000 },
  126: { passed: true, attempts: 1, when: 2000 },
}
assert.equal(recommendFor(undefined, 126, 0, [], oldRecords).level, 2, 'legacy records carry forward')
assert.equal(hit(replay(all, oldRecords), 202).level, 2, 'legacy estimate persists after a new submission')
const legacyReview = replay(all, {
  ...oldRecords,
  126: { ...oldRecords[126], wrong: true, misses: 2 },
})
assert.equal(legacyReview.level, 2)
assert.ok(legacyReview.credit[126])
assert.equal(legacyReview.recent[0].tries, 2)
assert.equal(legacyReview.recent[0].kind, 'miss')
let advanced
for (const n of [115, 126, 202, 205, 323, 312, 401, 403, 505, 517, 601, 622]) advanced = hit(advanced, n)
assert.equal(advanced.level, 6)
assert.equal(advanced.recent.length, 12)
const limited = hit(hit(advanced, 607), 608)
assert.equal(limited.level, 6)
assert.equal(limited.recent.length, 12)
assert.equal(recommend(undefined, [], {}, null, []).p, null)
console.log(
  'PASS adaptive recommendations · solo / hints / misses / retries / topics / manual override / legacy records / boundaries',
)
