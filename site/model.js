import { validChecks } from './checks/queue.js'
import { pathStep } from './ladders/index.js'
import { recommend, updateSkill, replay } from './adaptive.js'
import { credit, summary, localDay } from './rewards.js'
import db from './bank.json'
import { extras } from './extraPractice.js'
import paths from './paths.js'
import guide from './guide.js'
export const { topics, difficulties, stages } = db
export const all = [...db.problems, ...extras]
export const P = Object.fromEntries(all.map((p) => [p.n, p]))
export const core = all.filter((p) => p.curated)
export { paths, guide }
export const key = 'buxu.v1'
const fresh = () => ({
  version: 1,
  records: {},
  lessons: {},
  checks: {},
  exam: null,
  history: [],
  last: null,
  days: {},
  rewards: {},
  fixed: 0,
})
export const day = localDay
export const S = (() => {
  try {
    return parseBackup(localStorage.getItem(key))
  } catch {
    return fresh()
  }
})()
let lastSaved = JSON.stringify(S)
// Keep changes in other tabs. Only attributes edited here take precedence over storage.
function merge(was, local, remote) {
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y)
  for (const k of new Set([...Object.keys(was), ...Object.keys(remote)])) {
    if (eq(was[k], remote[k])) continue
    if (eq(was[k], local[k])) {
      if (remote[k] === undefined) delete local[k]
      else if (remote[k] && local[k] && typeof remote[k] === 'object' && !Array.isArray(remote[k]))
        merge(was[k] || {}, local[k], remote[k])
      else local[k] = remote[k]
    } else if (remote[k] && local[k] && typeof remote[k] === 'object' && !Array.isArray(remote[k]))
      merge(was[k] || {}, local[k], remote[k])
  }
}
function sync() {
  const current = localStorage.getItem(key)
  if (!current || current === lastSaved) return
  const remote = parseBackup(current)
  merge(JSON.parse(lastSaved), S, remote)
  lastSaved = current
}
window.addEventListener('storage', (e) => {
  if (e.key !== key) return
  try {
    sync()
    window.dispatchEvent(new Event('study'))
  } catch {
    window.dispatchEvent(new Event('saveFailed'))
  }
})
export function save(refresh = false) {
  try {
    sync()
    const text = JSON.stringify(S)
    localStorage.setItem(key, text)
    lastSaved = text
  } catch {
    window.dispatchEvent(new Event('saveFailed'))
  }
  if (refresh) window.dispatchEvent(new Event('study'))
}
export function grant(title, keys = []) {
  const date = day()
  const before = summary(S.rewards, date)
  const points = credit(S.rewards, date, keys)
  if (points) {
    const after = summary(S.rewards, date)
    const unlocked = after.milestones.filter((x, i) => x.done && !before.milestones[i].done)
    const detail = { title, points, unlocked: unlocked.map((x) => x.title) }
    window.dispatchEvent(new CustomEvent('reward', { detail }))
  }
  return points
}
export function earn(title, key) {
  if (grant(title, key ? [key] : [])) save(true)
}
export const rec = (n) => S.records[n] || (S.records[n] = {})
export const solved = (n) => !!S.records[n]?.passed
export const count = (ps) => ps.filter((p) => solved(p.n)).length
export const go = (url) => {
  location.hash = url
}
function reviewDue(now, streak) {
  const days = [1, 1, 3, 7, 14, 30][Math.min(5, streak)]
  const due = new Date(now)
  due.setDate(due.getDate() + days)
  due.setHours(0, 0, 0, 0)
  return due.getTime()
}
export function note(n, passed, help, code) {
  const now = Date.now(),
    r = rec(n),
    date = day(now)
  S.skill = updateSkill(S.skill, P[n], { passed, help, now })
  const first = !r.passed
  const correcting = !!r.wrong
  const restarted = r.restarted === true
  const freshAttempt = first || correcting || restarted
  const recall = passed && !first && restarted && !help && !correcting && r.due <= now && r.lastSolo !== date
  const keys = passed ? ['pass:' + n] : []
  if (passed && freshAttempt && !help) keys.push('solo:' + n)
  if (recall) keys.push('review:' + n + ':' + date)
  const title = recall
    ? '独立复习通过'
    : passed && freshAttempt
      ? help
        ? '通过测试'
        : '独立通过'
      : '今日签到'
  grant(title, keys)
  if (passed && !r.passed) {
    const paired = n === 324 ? 308 : n === 308 ? 324 : 0
    const copy = S.records[paired]
    r.firstSolo = !help && !r.exposed && !copy?.passed && !copy?.exposed && !copy?.help
  }
  r.attempts = (r.attempts || 0) + 1
  r.misses = passed ? 0 : (r.misses || 0) + 1
  r.when = now
  r.wrong = !passed
  r.hadError ||= !passed
  if (passed) {
    r.passed = true
    r.best = code
    delete r.restarted
    if (freshAttempt) {
      r.assisted = help
      if (!help) r.lastSolo = date
    }
    // Replaying the saved answer leaves an outstanding review outstanding.
    if (first || correcting || recall || (restarted && help)) {
      r.streak = recall ? (r.streak || 0) + 1 : first && !help ? 1 : 0
      r.due = reviewDue(now, r.streak)
    }
  } else {
    r.due = now
    r.streak = 0
  }
  S.days[date] = (S.days[date] || 0) + 1
  save(true)
}
export const pending = () =>
  all.filter((p) => S.records[p.n]?.due <= Date.now()).sort((a, b) => rec(a.n).due - rec(b.n).due)
export function related(n) {
  const linked = paths
    .filter((t) => t.ids.includes(n))
    .flatMap((t) => [...t.ids.slice(t.ids.indexOf(n) + 1), ...t.ids.slice(0, t.ids.indexOf(n))])
  const fixed = {
    126: 101,
    101: 224,
    224: 104,
    104: 106,
    115: 126,
    509: 508,
    308: 622,
    324: 622,
    301: 406,
    323: 312,
    213: 306,
    315: 328,
    121: 305,
    239: 103,
    231: 515,
    106: 206,
    201: 323,
    329: 503,
    225: 203,
    219: 301,
    305: 407,
  }
  return [
    ...new Set([
      fixed[n],
      ...linked,
      ...all.filter((p) => p.topics.includes(P[n].topics[0])).map((p) => p.n),
    ]),
  ]
    .filter((i) => i && P[i] && i !== n && !(i + n === 632 && [308, 324].includes(n)))
    .sort((a, b) => Number(solved(a)) - Number(solved(b)))
}
export function training(n = S.last) {
  const choice = recommend(S.skill, all, S.records, n, n ? related(n) : [], S.fixed)
  const p = choice.p
  const guided = !S.fixed && (!n || S.records[n]?.guided) && guide.some((g) => g.n === p.n)
  const mode = solved(p.n) ? 'redo' : guided ? 'guide' : 'problem'
  return { ...choice, mode, href: '#p/' + p.n + '/' + mode }
}
export function next() {
  const n = S.last
  if (!n && !S.fixed) return [P[115], '先让 Python 打出一句话，再用它给一列数求和。', 'start']
  if (!S.fixed) {
    const due = pending().find((q) => !rec(q.n).wrong)
    if (due) return [due, '这题今天该复习了。上次的代码还在，先试着从头写。', 'redo']
    const track = n && pathStep(rec(n).tab, n)
    if (track && solved(n) && !rec(n).wrong) {
      const step = track.ids.slice(track.pos + 1).find((id) => !solved(id) || rec(id).wrong)
      if (step)
        return [
          P[step],
          step === track.ids[1]
            ? '接着上次的例题，试着自己写。需要时可以打开提示。'
            : '上次做完了第二题。这次换个场景，先自己试一遍。',
          track.route,
        ]
    }
    if (n && !solved(n) && !rec(n).wrong)
      return [P[n], '上次停在这里。草稿已经存好了。', rec(n).tab || 'problem']
    if (n && rec(n).wrong && rec(n).misses < 2)
      return [P[n], '还有测试没通过。接着改上次的代码吧。', track?.route || 'problem']
  }
  const { p, reason, mode } = training(n)
  return [p, reason, mode]
}
export function coach(n) {
  const r = rec(n),
    topic = paths.find((t) => t.ids.includes(n))
  if ((r.misses || 0) < 2) return null
  const pre = topic?.ids
    .slice(0, topic.ids.indexOf(n))
    .reverse()
    .find((i) => !rec(i).streak)
  if (pre) return { href: '#p/' + pre + '/learn', text: '先回到「' + P[pre].title + '」看相同思路' }
  if (guide.some((g) => g.n === n)) return { tab: 'guide', text: '回到这道题的 Python 引导' }
  return { tab: 'learn', text: '看一次「' + P[n].method + '」的推演' }
}
export function makeExam() {
  const ids = []
  for (const level of db.examPlan) {
    const a = db.problems.filter(
      (p) =>
        p.difficulty === level &&
        !ids.includes(p.n) &&
        !([308, 324].includes(p.n) && ids.some((i) => [308, 324].includes(i))),
    )
    ids.push(a[Math.floor(Math.random() * a.length)].n)
  }
  S.exam = {
    ids,
    until: Date.now() + db.examMinutes * 60000,
    drafts: {},
    scores: {},
    submitted: {},
    index: 0,
  }
  save(true)
}
export function handIn() {
  const e = S.exam
  if (!e) return
  const score = e.ids.reduce((s, n) => s + (e.scores[n] || 0), 0) / e.ids.length
  S.history = [{ ...e, score, date: Date.now() }, ...S.history].slice(0, 8)
  S.exam = null
  save(true)
  go('exam')
}
export function backup() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }))
  link.download = '步序-' + day() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
export function parseBackup(src) {
  const t = JSON.parse(src)
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const examOk = (e) =>
    obj(e) &&
    Array.isArray(e.ids) &&
    e.ids.length === 8 &&
    e.ids.every((i) => P[i] && Number.isInteger(i)) &&
    obj(e.drafts) &&
    obj(e.scores) &&
    obj(e.submitted) &&
    Number.isFinite(e.until) &&
    e.ids.every(
      (i) =>
        [e.drafts[i], e.submitted[i]].every((c) => c == null || typeof c === 'string') &&
        Number.isFinite(e.scores[i] ?? 0),
    )
  if (
    !obj(t) ||
    t.version !== 1 ||
    !obj(t.records) ||
    !obj(t.lessons) ||
    !obj(t.days) ||
    !Array.isArray(t.history) ||
    !t.history.every((e) => examOk(e) && Number.isFinite(e.score) && Number.isFinite(e.date)) ||
    (t.exam && (!examOk(t.exam) || !Number.isInteger(t.exam.index) || !P[t.exam.ids[t.exam.index]])) ||
    (t.last != null && !Number.isInteger(t.last)) ||
    (t.last && !P[t.last])
  )
    throw Error('格式不匹配')
  for (const [n, r] of Object.entries(t.records)) {
    if (
      String(Number(n)) !== n ||
      !P[Number(n)] ||
      !obj(r) ||
      (r.restarted != null && typeof r.restarted !== 'boolean') ||
      (r.opening != null && (!Number.isInteger(r.opening) || r.opening < 0 || r.opening > 6)) ||
      (r.step != null &&
        (!Number.isInteger(r.step) ||
          r.step < 0 ||
          r.step >= guide.filter((g) => g.n === Number(n)).length)) ||
      ![r.code, r.best, r.tab, r.prev, r.prediction, r.thought, r.reflection].every(
        (v) => v == null || typeof v === 'string',
      ) ||
      ![r.attempts, r.streak, r.due, r.when, r.step, r.misses, r.visited].every(
        (v) => v == null || Number.isFinite(v),
      )
    )
      throw Error('答题记录不完整')
  }
  if (
    Object.values(t.lessons).some((v) => typeof v !== 'string') ||
    Object.values(t.days).some((v) => !Number.isFinite(v))
  )
    throw Error('引导或日期记录错误')
  if (t.extras != null && (!obj(t.extras) || !Object.values(t.extras).every((x) => typeof x === 'boolean')))
    throw Error('看板选项无效')
  if (t.checks === undefined) t.checks = {}
  if (!validChecks(t.checks)) throw Error('随手练记录无效')
  if (t.fixed == null) t.fixed = 0
  if (!Number.isInteger(t.fixed) || t.fixed < 0 || t.fixed > 6) throw Error('难度设置无效')
  const level = (x) => Number.isInteger(x) && x > 0 && x <= 6
  const runs = (x) => Number.isInteger(x) && Math.abs(x) <= 1
  if (t.skill == null) t.skill = replay(all, t.records)
  const skill = t.skill
  if (
    skill != null &&
    (!obj(skill) ||
      !level(skill.level) ||
      !runs(skill.run) ||
      !obj(skill.topics) ||
      !Object.values(skill.topics).every(level) ||
      !obj(skill.runs) ||
      !Object.values(skill.runs).every(runs) ||
      !obj(skill.credit) ||
      !Object.keys(skill.credit).every((n) => P[+n]) ||
      !Array.isArray(skill.recent) ||
      skill.recent.length > 12 ||
      !skill.recent.every(
        (e) =>
          obj(e) &&
          P[e.n] &&
          Number.isInteger(e.n) &&
          level(e.d) &&
          Number.isFinite(e.at) &&
          Number.isInteger(e.tries) &&
          ['help', 'solo', 'miss'].includes(e.kind) &&
          runs(e.shift),
      ))
  )
    throw Error('难度记录不完整')
  const dateOk = (s) =>
    typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && day(new Date(s + 'T12:00:00')) === s
  if (t.rewards == null) {
    t.rewards = {}
    for (const d of Object.keys(t.days)) if (dateOk(d)) credit(t.rewards, d)
    for (const [n, r] of Object.entries(t.records))
      if (r.passed && r.when) {
        const d = day(r.when)
        if (dateOk(d))
          credit(t.rewards, d, ['pass:' + n, ...(r.lastSolo || !r.assisted ? ['solo:' + n] : [])])
      }
  }
  if (
    !obj(t.rewards) ||
    !Object.entries(t.rewards).every(([key, d]) => {
      if (!dateOk(d)) return false
      const [kind, num] = key.split(':')
      if (kind === 'day') return key === 'day:' + d
      if (kind === 'guide')
        return (
          /^guide:\d+-\d+$/.test(key) &&
          guide.filter((g) => g.n === +num.split('-')[0]).length > +num.split('-')[1]
        )
      return (
        !!P[+num] &&
        String(+num) === num &&
        (key === 'pass:' + num ||
          key === 'solo:' + num ||
          key === 'watch:' + num ||
          key === 'review:' + num + ':' + d)
      )
    })
  )
    throw Error('积分记录无效')
  return t
}
