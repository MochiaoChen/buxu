// In-memory browser store, local calendar and course data. No live student records.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { questions } from '../site/checks/index.js'
import { attempt, pickChecks, dueChecks, stillLearning, validChecks } from '../site/checks/queue.js'
import { ladders } from '../site/ladders/index.js'
import paths from '../site/paths.js'

registerHooks({
  resolve(s, context, next) {
    const result = next(s, context)
    return s.endsWith('.json') ? { ...result, importAttributes: { type: 'json' } } : result
  },
})
const memory = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) },
})
globalThis.window = new EventTarget()
const { S, P, day, parseBackup, save, key, note, next, rec } = await import('../site/model.js')
const ids = (items) => items.map(({ id }) => id)
assert.equal(paths.length, 38)
assert.deepEqual(Object.keys(questions), Object.keys(paths))
const prompts = new Set()
for (const [group, qs] of Object.entries(questions)) {
  assert.equal(qs.length, 2, group)
  assert.ok(ladders[group].ids.every((n) => P[n]))
  const selected = pickChecks(group, S)
  assert.deepEqual(ids(selected), [group + '-0', group + '-1'])
  for (const { group: number, index } of selected) {
    assert.equal(number, +group)
    const { prompt, choices, answer } = qs[index]
    assert.ok(prompt.trim() && !prompts.has(prompt), prompt)
    prompts.add(prompt)
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 3, prompt)
    assert.equal(choices.length, 3)
    assert.equal(new Set(choices.map(([option]) => option)).size, 3)
    assert.equal(new Set(choices.map(([, why]) => why)).size, 3)
    for (const choice of choices) {
      assert.equal(choice.length, 2)
      assert.ok(
        choice.every((s) => s.trim().length),
        prompt,
      )
    }
  }
}
assert.equal(prompts.size, 76)
assert.deepEqual(pickChecks('38', S), [])
assert.deepEqual(pickChecks('review', S), [])
assert.deepEqual(pickChecks('', S), [])
console.log('PASS 38 topics, 76 distinct prompts and 228 options with feedback')

const evening = new Date('2026-03-07T23:58:00').getTime()
const tomorrow = new Date('2026-03-08T00:00:00').getTime()
const following = new Date('2026-03-09T00:00:00').getTime()
const today = day(evening)
const fresh = () => ({ checks: {}, records: {}, last: null })
const mixed = fresh()
const draw = (seen) => pickChecks(undefined, mixed, today, seen)
assert.deepEqual(ids(draw()), ['0-0', '1-0', '2-0'])
mixed.last = 701
assert.equal(draw()[0].group, 37)
mixed.last = 201
mixed.records[201] = { tab: 'path14' }
assert.equal(draw()[0].group, 14)
const allSkipped = []
for (let i = 0; i < 26; i++) {
  const batch = draw(allSkipped)
  assert.equal(new Set(batch.map((q) => q.group)).size, 3)
  assert.ok(!ids(batch).some((id) => allSkipped.slice(-3).includes(id)))
  allSkipped.push(...ids(batch))
}
assert.equal(new Set(allSkipped).size, 76)
assert.deepEqual(mixed.checks, {})

const queue = fresh()
const { checks } = queue
const review = (date, seen) => ids(pickChecks('review', queue, day(date), seen))
for (const [i, id] of ['37-0', '37-1', '1-1', '2-1'].entries()) attempt(checks, id, false, evening + i)
attempt(checks, '37-0', true, evening + 10)
assert.deepEqual(checks['37-0'], { rounds: 2, first: 1, at: evening + 10, missed: evening })
assert.deepEqual(dueChecks(checks, today), [])
assert.equal(stillLearning(checks).length, 4)
assert.equal(review(evening).length, 3)
assert.deepEqual(review(evening, review(evening)), ['37-0'])
const past = review(tomorrow)
assert.deepEqual(past, ['37-0', '37-1', '1-1'])
assert.deepEqual(review(tomorrow, past), ['2-1'])
assert.deepEqual(dueChecks(checks, day(tomorrow)).length, 4)
assert.deepEqual(ids(pickChecks(undefined, queue, day(tomorrow))), ['37-1', '1-1', '2-1'])
attempt(checks, '2-1', true, tomorrow)
attempt(checks, '37-0', false, tomorrow)
attempt(checks, '37-0', true, tomorrow + 5)
assert.deepEqual(review(tomorrow), ['37-1', '1-1'])
assert.deepEqual(review(following), ['37-1', '1-1', '37-0'])
for (const id of review(following)) attempt(checks, id, true, following)
assert.deepEqual(stillLearning(checks), [])
console.log('PASS fresh, recent and mixed sets, skips, same-day retries and next-day review')

const legacy = JSON.parse(JSON.stringify(S))
delete legacy.checks
assert.deepEqual(parseBackup(JSON.stringify(legacy)).checks, {})
const row = { rounds: 1, first: 0, at: evening, missed: evening }
for (const bad of [
  null,
  [],
  'no',
  { '38-0': row },
  { '0-2': row },
  { '1-0': null },
  ...[
    { rounds: 0 },
    { rounds: 1.5 },
    { first: 2 },
    { first: -1 },
    { first: 1 },
    { missed: -1 },
    { missed: tomorrow },
    { at: 8.64e15 },
    { at: null },
  ].map((patch) => ({ '0-0': { ...row, ...patch } })),
]) {
  assert.ok(!validChecks(bad))
  assert.throws(() => parseBackup(JSON.stringify({ ...legacy, checks: bad })), /随手练/)
}
for (const id of new Set(allSkipped)) attempt(S.checks, id, id.endsWith('1'), evening)
save()
assert.deepEqual(parseBackup(memory.get(key)).checks, S.checks)
assert.deepEqual(S.records, {})
assert.deepEqual(S.rewards, {})
assert.deepEqual(S.days, {})
console.log('PASS legacy backups, invalid entries, all 76 records and isolated check history')

const resume = (n, mode) => {
  const [problem, , route] = next()
  assert.deepEqual([problem.n, route], [n, mode])
}
resume(115, 'start')
for (const [group, { ids }] of Object.entries(ladders)) {
  S.records = {}
  const route = 'path' + group
  for (const [i, n] of ids.entries()) {
    S.last = n
    rec(n).tab = route
    resume(n, route)
    note(n, false, false, 'draft')
    resume(n, route)
    note(n, true, false, 'passed')
    if (i !== 2) resume(ids[i + 1], route)
  }
  S.last = ids[0]
  delete S.records[ids[2]]
  resume(ids[2], route)
}
console.log('PASS homepage continuity on all 38 paths, including first misses and solved middle steps')
