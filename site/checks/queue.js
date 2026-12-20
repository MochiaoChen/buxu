import paths from '../paths.js'
import { ladders } from '../ladders/index.js'
import { localDay } from '../rewards.js'

const entries = paths.flatMap((_, group) =>
  [0, 1].map((index) => ({ group, index, id: group + '-' + index })),
)
const valid = new Set(entries.map((x) => x.id))
export function validChecks(data) {
  return (
    data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.entries(data).every(
      ([id, r]) =>
        valid.has(id) &&
        r &&
        typeof r === 'object' &&
        !Array.isArray(r) &&
        Number.isSafeInteger(r.rounds) &&
        r.rounds > 0 &&
        Number.isSafeInteger(r.first) &&
        r.first >= 0 &&
        r.first <= r.rounds &&
        Number.isSafeInteger(r.at) &&
        r.at > 0 &&
        r.at < 8.64e15 &&
        (!r.missed
          ? r.missed === 0
          : Number.isSafeInteger(r.missed) && r.missed > 0 && r.missed <= r.at && r.first < r.rounds),
    )
  )
}

// Only the first choice in a round counts. Replaying a missed item on
// the same local date gives practice but cannot clear tomorrow's review.
export function attempt(checks, id, correct, now = Date.now()) {
  const prior = checks[id]
  const missed = prior?.missed || 0
  checks[id] = {
    rounds: (prior?.rounds || 0) + 1,
    first: (prior?.first || 0) + Number(correct),
    at: now,
    missed: !correct ? now : missed && localDay(missed) === localDay(now) ? Math.min(now, missed) : 0,
  }
}

export function stillLearning(checks) {
  return entries.filter((x) => checks[x.id]?.missed).sort((a, b) => checks[a.id].missed - checks[b.id].missed)
}

export function dueChecks(checks, today = localDay()) {
  return stillLearning(checks).filter((x) => localDay(checks[x.id].missed) < today)
}

// 'seen' is local to the open practice session. A skip should move the queue
// forward without recording an attempt or forgiving an outstanding review.
export function pickChecks(mode, state, today = localDay(), seen = []) {
  const { checks, records, last } = state
  if (mode === 'review') {
    const due = dueChecks(checks, today)
    const pool = due.length ? due : stillLearning(checks).sort((a, b) => checks[a.id].at - checks[b.id].at)
    const fresh = pool.filter((q) => !seen.includes(q.id))
    return (fresh.length ? fresh : pool).slice(0, 3)
  }
  if (mode !== undefined) return entries.filter((x) => String(x.group) === mode)
  const activity = paths.map((path, i) =>
    Math.max(
      0,
      ...[...path.ids, ...ladders[i].ids].map((n) =>
        n === last
          ? records[n]?.tab === 'path' + i
            ? Infinity
            : Number.MAX_SAFE_INTEGER
          : records[n]?.visited || records[n]?.when || 0,
      ),
    ),
  )
  function priority({ id }) {
    const r = checks[id]
    if (!r) return 1
    if (r.missed && localDay(r.missed) < today) return 0
    return localDay(r.at) < today ? 2 : 3
  }
  // Revisit mistakes first. For new topics, start with recent coursework.
  // Pick at most one question from any group in the mixed set.
  const ranked = [...entries].sort((a, b) => {
    return (
      seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id) ||
      priority(a) - priority(b) ||
      (checks[a.id]?.at || 0) - (checks[b.id]?.at || 0) ||
      activity[b.group] - activity[a.group] ||
      a.group - b.group
    )
  })
  const out = []
  for (const x of ranked) {
    if (!out.some((y) => y.group === x.group)) out.push(x)
    if (out.length === 3) break
  }
  return out
}
