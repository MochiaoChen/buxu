// Only a full submission is evidence. Keep the model serializable, and never
// consult a wall clock here. The caller supplies the submission timestamp.
const canonical = (n) => (Number(n) === 324 ? 308 : Number(n))
const valid = (level) => Number.isInteger(level) && level >= 1 && level <= 6
const labels = (p) => [...new Set(p?.topics || [])]
const recentOf = (skill) => (Array.isArray(skill?.recent) ? skill.recent : [])
const start = (value) => (valid(value) ? value : 1)

// Two independent successes at or above the current level open the next one.
// One miss alone is a chance to try again. Two misses or assisted attempts
// trigger a smaller step. A lower-level warm-up cannot drive promotion.
function transition(level, run, difficulty, kind) {
  let next
  if (kind === 'solo') next = difficulty >= level ? Math.max(0, run) + 1 : 0
  else next = Math.min(0, run) - 1
  if (next >= 2) return [Math.min(6, level + 1), 0]
  if (next <= -2) return [Math.max(1, level - 1), 0]
  return [level, next]
}

export function updateSkill(previous, p, { passed, help, now }) {
  const level = start(previous?.level)
  const topics = { ...previous?.topics },
    runs = { ...previous?.runs }
  const recent = recentOf(previous)
  const id = canonical(p.n),
    d = start(p.difficulty)
  const at = Number.isFinite(now) ? now : 0
  const kind = !passed ? 'miss' : help ? 'help' : 'solo'
  const prev = recent[0],
    same = canonical(prev?.n) === id
  const tries = same && prev.kind === kind ? prev.tries + 1 : 1
  const credit = { ...previous?.credit }
  // One completed exercise contributes at most once, even if replayed under
  // another number. Immediate resubmissions can't turn assisted work into a win.
  // One unresolved item may cause a single demotion but never a cascade.
  const next = { level, run: previous?.run || 0, topics, runs, credit }
  const repeatedMiss = kind === 'miss' && same && prev.kind === 'miss' && (prev.tries >= 2 || prev.eased)
  const count = !credit[id] && !repeatedMiss
  const tags = labels(p)
  if (count) {
    ;[next.level, next.run] = transition(level, next.run, d, kind)
    for (const topic of tags) {
      const before = valid(topics[topic]) ? topics[topic] : level
      ;[topics[topic], runs[topic]] = transition(before, runs[topic] || 0, d, kind)
    }
    if (passed) credit[id] = true
  }
  const eased = kind === 'miss' && (next.level < level || (same && prev.eased) || tries >= 2)
  const shift = next.level - level
  const event = { n: p.n, d, topics: tags, kind, at, tries, shift, eased: !!eased }
  next.recent = [event, ...recent.filter((e) => canonical(e.n) !== id)].slice(0, 12)
  return next
}

// Recover a conservative starting estimate for backups made before this model.
export function replay(all, records = {}) {
  const seen = all
    .filter((p) => records[p.n]?.attempts)
    .sort((a, b) => (records[a.n].when || 0) - (records[b.n].when || 0))
  let skill
  for (const p of seen) {
    const r = records[p.n]
    const event = { passed: !!r.passed, help: !!r.assisted, now: r.when }
    skill = updateSkill(skill, p, event)
    if (r.wrong && r.passed) skill = updateSkill(skill, p, { ...event, passed: false })
    if (r.wrong && r.misses >= 2) skill = updateSkill(skill, p, { ...event, passed: false })
  }
  return skill
}

export function recommend(skill, all, records = {}, last = null, relatedIds = [], level = 0) {
  if (!all.length) return { p: null, level: 0, reason: '当前没有可推荐的题目。' }
  const forced = valid(Number(level)) ? Number(level) : 0
  const focus = all.find((p) => p.n === Number(last))
  const first = all.find((p) => p.n === 115)
  if (
    !focus &&
    !forced &&
    first &&
    !recentOf(skill).length &&
    !Object.values(records).some((r) => r?.attempts)
  ) {
    return { p: first, level: first.difficulty, reason: '先用一道列表求和题练习循环和条件判断。' }
  }
  const model = skill || replay(all, records)
  const recent = recentOf(model)
  const event = recent[0]
  const base = start(model?.level)
  const anchor = focus || all.find((q) => q.n === event?.n)
  const topics = labels(anchor)
  const local = topics.map((t) => model?.topics?.[t]).filter(valid)
  const same = event && canonical(event.n) === canonical(anchor?.n)
  const struggling = same && (event.kind === 'miss' || event.kind === 'help')
  // A familiar or unfamiliar topic moves the working level by at most one.
  let target = local.length ? Math.max(1, base - 1, Math.min(base + 1, Math.min(...local))) : base
  if (same && event.shift > 0) target = base
  if (struggling) {
    target = Math.min(target, base, Math.max(1, event.d - Number(event.eased || event.shift < 0)))
  }
  if (forced) target = forced
  const links = new Map(relatedIds.map((id, i) => [Number(id), i]))
  const recentIds = new Set(recent.slice(0, 5).map((e) => canonical(e.n)))
  const done = new Set(
    Object.keys(records)
      .filter((k) => records[k]?.passed)
      .map(canonical),
  )
  for (const event of recent) if (event.kind !== 'miss') done.add(canonical(event.n))
  const others = all.filter((q) => canonical(q.n) !== canonical(anchor?.n))
  let pool = others.length ? others : all
  const exact = pool.filter((q) => q.difficulty === target)
  if (forced && exact.length) pool = exact
  else if (!forced && struggling && pool.some((q) => q.difficulty <= target))
    pool = pool.filter((q) => q.difficulty <= target)
  const ranked = pool
    .map((p, index) => {
      const id = canonical(p.n),
        tags = labels(p)
      const shared = topics.filter((t) => tags.includes(t))
      const linked = links.has(p.n)
      const distance = Math.abs(target - p.difficulty)
      const strength = shared.length ? Math.min(...shared.map((t) => start(model?.topics?.[t]))) : base
      // Distance dominates ordinary ties. Recent items and completed copies
      // should lose to fresh work without causing a large jump in difficulty.
      const score =
        distance * 85 +
        (recentIds.has(id) ? 155 : 0) +
        (done.has(id) ? 100 : 0) -
        (shared.length ? 40 : 0) -
        shared.length * 5 -
        (linked ? 30 / (1 + links.get(p.n)) : 0) -
        (p.curated ? 5 : 0) +
        Math.abs(p.difficulty - strength) * 4
      return { p, score, index, topic: shared[0] || tags[0] }
    })
    .sort((a, b) => a.score - b.score || a.index - b.index)
  const { p, topic } = ranked[0]
  const practice = p.difficulty + ' 级的「' + (topic || p.title) + '」'
  const again = p.difficulty < anchor?.difficulty ? '先练 ' + practice + '。' : '换一道题试试。'
  let reason
  if (forced)
    reason =
      p.difficulty === forced
        ? '按你选的 ' + forced + ' 级难度，试试「' + (topic || p.title) + '」。'
        : '没有其他 ' + forced + ' 级题了，试试 ' + practice + '。'
  else if (same && event.shift > 0)
    reason =
      p.difficulty === base
        ? '连续两题独立通过，难度从 ' + (base - 1) + ' 级升到 ' + base + ' 级。'
        : '连续两题独立通过，接下来试试 ' + practice + '。'
  else if (struggling && event.kind === 'help') reason = '上一题借助提示通过，这次试试自己写。'
  else if (struggling && event.tries >= 2) reason = '这道题连续 ' + event.tries + ' 次没通过，' + again
  else if (struggling && event.shift < 0) reason = '上一题还没通过，' + again
  else if (struggling) reason = '上一题还有用例没通过，先试试 ' + practice + '。'
  else if (same && event.kind === 'solo')
    reason = topics.includes(topic)
      ? '上一题独立通过了，再练一道「' + topic + '」。'
      : '上一题独立通过了，接下来试试 ' + practice + '。'
  else
    reason = topics.includes(topic)
      ? '继续练「' + topic + '」，这次选了 ' + p.difficulty + ' 级。'
      : '这次试试 ' + practice + '。'
  return { p, level: p.difficulty, reason }
}
