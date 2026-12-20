// Run with Node >= 22.15. Use the same modules as the app with a disposable
// browser store. No personal progress or system clock changes.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, next) {
    const result = next(specifier, context)
    return specifier.endsWith('.json') ? { ...result, importAttributes: { type: 'json' } } : result
  },
})
const memory = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) },
})
globalThis.window = new EventTarget()
const { S, rec, note, pending, parseBackup, key } = await import('../site/model.js')
const reviews = () => Object.keys(S.rewards).filter((k) => k.startsWith('review:'))
const due = (n) => pending().some((p) => p.n === n)
const setTime = (time) => {
  const now = new Date(time).getTime()
  assert.ok(Number.isFinite(now))
  Date.now = () => now
}
const actualNow = Date.now
try {
  // 8 March is the short day around DST in New York.
  setTime('2026-03-07T23:20:00')
  const r = rec(115)
  note(115, true, false, 'answer')
  assert.equal(r.streak, 1)
  assert.equal(r.due, new Date('2026-03-08T00:00:00').getTime())
  assert.equal(due(115), false)

  setTime('2026-03-08T14:20:00')
  assert.equal(due(115), true)
  note(115, true, false, 'answer')
  assert.deepEqual(reviews(), [])
  assert.equal(r.streak, 1)
  assert.equal(due(115), true)

  r.restarted = true
  note(115, true, false, 'fresh answer')
  assert.equal(r.restarted, undefined)
  assert.equal(r.streak, 2)
  assert.equal(r.due, new Date('2026-03-11T00:00:00').getTime())
  assert.deepEqual(reviews(), ['review:115:2026-03-08'])
  assert.equal(due(115), false)

  setTime('2026-03-09T12:00:00')
  r.restarted = true
  note(115, true, false, 'early answer')
  assert.equal(r.streak, 2)
  assert.equal(r.due, new Date('2026-03-11T00:00:00').getTime())
  assert.equal(reviews().length, 1)

  setTime('2026-03-11T23:55:00')
  r.restarted = true
  note(115, false, false, 'mistake')
  assert.equal(r.restarted, true)
  assert.ok(due(115))
  note(115, true, false, 'correction')
  assert.equal(r.due, new Date('2026-03-12T00:00:00').getTime())
  assert.equal(reviews().length, 1)
  assert.equal(r.streak, 0)
  assert.equal(r.restarted, undefined)

  setTime('2026-03-12T08:00:00')
  r.restarted = true
  note(115, true, true, 'assisted')
  assert.equal(r.assisted, true)
  assert.equal(r.streak, 0)
  assert.equal(r.due, new Date('2026-03-13T00:00:00').getTime())
  assert.equal(reviews().length, 1)

  setTime('2026-12-31T21:30:00')
  note(126, true, true, 'guided')
  assert.equal(rec(126).due, new Date('2027-01-01T00:00:00').getTime())
  setTime('2027-01-01T10:00:00')
  note(126, true, false, 'guided')
  assert.equal(rec(126).assisted, true)
  assert.equal(S.rewards['solo:126'], undefined)
  assert.ok(due(126))
  rec(126).restarted = true
  note(126, true, false, 'independent')
  assert.equal(rec(126).assisted, false)
  assert.equal(rec(126).streak, 1)
  assert.equal(S.rewards['solo:126'], '2027-01-01')
  assert.equal(S.rewards['review:126:2027-01-01'], '2027-01-01')
  assert.deepEqual(parseBackup(memory.get(key)).records, S.records)
  console.log(
    'PASS calendar reviews, saved-answer replay, independent retries, corrections and assisted reviews',
  )
} finally {
  Date.now = actualNow
}
