// Credits are immutable by event key. Reopening an example or resubmitting
// a solved exercise can never multiply the original credit.
export const value = { day: 2, guide: 5, watch: 3, pass: 10, solo: 10, review: 5 }
export const localDay = (d = Date.now()) => new Date(d).toLocaleDateString('sv-SE')
export function offset(date, days) {
  const d = new Date(date + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return localDay(d)
}
export function credit(ledger, date, keys = []) {
  const earned = []
  for (const key of ['day:' + date, ...keys]) {
    if (!Object.hasOwn(ledger, key)) {
      ledger[key] = date
      earned.push(key)
    }
  }
  return earned.reduce((total, k) => total + value[k.split(':')[0]], 0)
}
export function summary(ledger, today = localDay()) {
  const daily = {},
    counts = {},
    items = Object.entries(ledger)
  let total = 0
  for (const [key, date] of items) {
    const kind = key.split(':')[0],
      points = value[kind]
    total += points
    counts[kind] = (counts[kind] || 0) + 1
    daily[date] = (daily[date] || 0) + points
  }
  const days = Object.keys(daily).sort()
  let streak = 0,
    longest = 0,
    prev
  for (const d of days) {
    streak = prev && offset(prev, 1) === d ? streak + 1 : 1
    longest = Math.max(longest, streak)
    prev = d
  }
  if (prev !== today && prev !== offset(today, -1)) streak = 0
  const milestones = [
    ['第一行 Python', '成功运行一次入门示例', counts.guide, 1],
    ['从头到尾', '看完 3 道题的动画', counts.watch, 3],
    ['独立解题', '不看提示或题解，通过一道题', counts.solo, 1],
    ['隔天再写', '到期后独立重做一道题', counts.review, 1],
    ['一周不落', '连续签到 7 天', longest, 7],
    ['十题', '独立通过 10 道题', counts.solo, 10],
    ['Python 入门', '运行全部 20 个入门示例', counts.guide, 20],
    ['五十题', '独立通过 50 道题', counts.solo, 50],
    ['全部通过', '完成题库的 166 道题', counts.pass, 166],
  ].map(([title, description, actual = 0, target]) => ({
    title,
    description,
    actual,
    target,
    done: actual >= target,
  }))
  return { daily, total, streak, longest, counts, days, milestones, today }
}
