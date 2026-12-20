/** @jsxImportSource ./localized */
import { locale } from './i18n'
import React, { useState, useEffect } from 'react'
import {
  CalendarCheck,
  ArrowRight,
  ChevronDown,
  Check,
  ArrowUpRight,
  Medal,
  SlidersHorizontal,
} from 'lucide-react'
import { S, P, save, earn, training, difficulties } from './model'
import { summary, offset } from './rewards'
import './progress.css'

function Stamp({ today }) {
  const done = !!S.rewards['day:' + today]
  return (
    <button className="textLink stamp" disabled={done} onClick={() => earn('今日签到')}>
      {done ? <Check /> : <CalendarCheck />}
      {done ? '已签到' : '签到 +2'}
    </button>
  )
}
function Choice() {
  const current = S.skill?.level || 1
  return (
    <label className="levelChoice">
      <SlidersHorizontal />
      <span>
        {S.fixed ? '固定' : '动态难度'} · {difficulties[S.fixed || current]}
      </span>
      <ChevronDown />
      <select
        aria-label="练习难度"
        value={S.fixed}
        onChange={(e) => {
          S.fixed = +e.target.value
          save(true)
        }}
      >
        <option value={0}>自动调整　{difficulties[current]}</option>
        {Object.entries(difficulties).map(([n, title]) => (
          <option key={n} value={n}>
            {n} 级　{title}
          </option>
        ))}
      </select>
    </label>
  )
}
export function ProgressStrip() {
  const { total, streak, today } = summary(S.rewards)
  return (
    <div className="progressStrip">
      <Choice />
      <div className="flex">
        <a className="textLink" href="#progress">
          <Medal />
          {total} 积分<span className="runDays">连续 {streak} 天</span>
          <ArrowUpRight />
        </a>
        <Stamp today={today} />
      </div>
    </div>
  )
}

export function RewardNotice() {
  const [event, set] = useState(null)
  useEffect(() => {
    let timer
    const notify = (e) => {
      if (!S.extras?.notice) return
      clearTimeout(timer)
      set({ ...e.detail, id: Date.now() })
      timer = setTimeout(() => set(null), 3000)
    }
    const reset = () => set(null)
    window.addEventListener('reward', notify)
    window.addEventListener('hashchange', reset)
    const refresh = () => {
      if (!document.hidden) window.dispatchEvent(new Event('study'))
    }
    document.addEventListener('visibilitychange', refresh)
    let tick
    function schedule() {
      const tomorrow = new Date()
      tomorrow.setHours(24, 0, 0, 100)
      tick = setTimeout(
        () => {
          refresh()
          schedule()
        },
        Math.max(500, tomorrow - Date.now()),
      )
    }
    schedule()
    return () => {
      window.removeEventListener('reward', notify)
      window.removeEventListener('hashchange', reset)
      document.removeEventListener('visibilitychange', refresh)
      clearTimeout(timer)
      clearTimeout(tick)
    }
  }, [])
  return (
    <div role="status" className="noticeArea">
      {event && (
        <div key={event.id} className="rewardPop">
          <Medal />
          <span>
            {event.title}
            {event.unlocked.length ? ' · 解锁「' + event.unlocked.join('」「') + '」' : ''}
          </span>
          <b>+{event.points} 分</b>
        </div>
      )}
    </div>
  )
}
function Signature({ index, done }) {
  // Distinct line drawings grow from rotated ellipses, one for each milestone.
  const [k, ry, dx] = [
    [3, 9, 6],
    [8, 6, 7],
    [5, 10, 5],
    [10, 4, 5],
    [7, 7, 6],
    [14, 8, 4],
    [6, 12, 4],
    [16, 5, 3],
    [19, 9, 3],
  ][index]
  return (
    <svg className="sig" viewBox="-26 -26 52 52" aria-hidden="true" fill="none" stroke="currentColor">
      {Array.from({ length: k }, (_, i) => (
        <ellipse
          key={i}
          cx={dx}
          cy="0"
          rx={22 - dx}
          ry={ry}
          strokeWidth={k < 10 ? 1.15 : 0.78}
          transform={'rotate(' + (i * 360) / k + ')'}
        />
      ))}
      {done && <circle r="2" fill="currentColor" />}
    </svg>
  )
}
function Calendar({ stats }) {
  const { today, daily } = stats
  const [selected, pick] = useState(null)
  const date = selected || today
  const start = offset(today, -77 - ((new Date(today + 'T12:00:00').getDay() + 6) % 7))
  const dates = Array.from({ length: 84 }, (_, i) => offset(start, i))
  return (
    <section className="activityCalendar">
      <div className="flex between">
        <h2>签到记录</h2>
        <small>近 12 周</small>
      </div>
      <div className="flex dayGraph">
        <div className="daysOfWeek">
          {['一', '', '三', '', '五', '', '日'].map((d, i) => (
            <small key={i}>{d}</small>
          ))}
        </div>
        <div className="dayGrid">
          {dates.map((d) =>
            d > today ? (
              <i key={d} />
            ) : (
              <button
                key={d}
                type="button"
                aria-pressed={date === d}
                title={d + ' · ' + (daily[d] || 0) + ' 分'}
                aria-label={d + ' · ' + (daily[d] || 0) + ' 分'}
                onClick={() => pick(d)}
                className={'heat' + (!daily[d] ? 0 : daily[d] < 5 ? 1 : daily[d] < 20 ? 2 : 3)}
              />
            ),
          )}
        </div>
      </div>
      <small className="calendarCaption">
        {new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(
          new Date(date + 'T12:00:00'),
        )}
        　{daily[date] ? daily[date] + ' 积分' : '没有签到'}
        <span>
          少 <i className="heat0" />
          <i className="heat1" />
          <i className="heat2" />
          <i className="heat3" /> 多
        </span>
      </small>
    </section>
  )
}
export default function Progress() {
  const stats = summary(S.rewards),
    { total, daily, today, streak, longest, milestones } = stats
  const choice = training(),
    base = S.skill?.level || 1
  const last = S.skill?.recent?.[0]
  const shift = last?.shift || 0
  return (
    <main className="wrap achievement">
      <header className="flex between">
        <h1>学习看板</h1>
        <Stamp today={today} />
      </header>
      <section className="scoreList">
        {[
          ['累计积分', total],
          ['今日积分', daily[today] || 0],
          ['连续签到', streak],
          ['最长连续', longest],
        ].map(([name, n], idx) => (
          <div key={name}>
            <small>{name}</small>
            <strong>
              {n.toLocaleString(locale)}
              {idx > 1 && <small>天</small>}
            </strong>
          </div>
        ))}
      </section>
      <div className="boardGrid">
        <section className="personal">
          <div className="flex between">
            <h2>下一题</h2>
            <Choice />
          </div>
          <div className="levelLine" aria-label={'推荐难度 ' + choice.level + ' 级'}>
            {Object.values(difficulties).map((s, i) => (
              <span key={i} className={i + 1 === choice.level ? 'target' : ''}>
                <i />
                {s}
              </span>
            ))}
          </div>
          <a className="goTrain" href={choice.href}>
            <span>{choice.p.title}</span>
            <ArrowRight />
          </a>
          <p>{choice.reason}</p>
          {last && (
            <small>
              上次提交　<a href={'#p/' + last.n + '/problem'}>{P[last.n].title}</a> ·{' '}
              {{ solo: '独立通过', miss: '未通过', help: '借助提示通过' }[last.kind]}{' '}
              {shift ? '　' + (base - shift) + ' 级 → ' + base + ' 级' : ''}
            </small>
          )}
          <details>
            <summary>
              难度怎么算？
              <ChevronDown />
            </summary>
            <p>
              第一次从入门题开始。连续独立通过两道不同的题，且都达到当前难度，就升一级。连续两次没通过或需要提示，就退一级。最低
              1 级，最高 6 级。
            </p>
            <p>
              通过同一道题只计算一次。同一题一直没过，最多退一级。选题还会参考你在各知识点上的表现，优先找同类新题。固定难度只改变推荐，切回自动就能接着练。
            </p>
            <p>积分和签到不影响选题。模拟考按考试题型出卷，成绩单独保存。</p>
          </details>
        </section>
        <Calendar stats={stats} />
      </div>
      <div className="flex between badgeHead">
        <h2>成就</h2>
        <small>
          已解锁 {milestones.filter((x) => x.done).length} / {milestones.length}
        </small>
      </div>
      <section className="badges">
        {milestones.map(({ title, description, actual, target, done }, i) => (
          <div className={'badgeItem ' + (done ? 'lit' : '')} key={title}>
            <Signature index={i} done={done} />
            <div>
              <b>{title}</b>
              <small>{description}</small>
            </div>
            <span>{done ? <Check aria-label="已解锁" /> : Math.min(actual, target) + '/' + target}</span>
          </div>
        ))}
      </section>
      <details className="displayOptions">
        <summary>
          显示选项 <ChevronDown />
        </summary>
        {[
          ['strip', '在学习台显示签到、积分和难度'],
          ['notice', '获得积分或解锁成就时提醒我'],
        ].map(([k, text]) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={!!S.extras?.[k]}
              onChange={(e) => {
                S.extras = { ...S.extras, [k]: e.target.checked }
                save(true)
              }}
            />
            {text}
          </label>
        ))}
      </details>
      <details className="rules">
        <summary>
          积分怎么算？
          <ChevronDown />
        </summary>
        <p>每天签到得 2 分。运行入门示例、看完一道题的动画或提交答案，都会自动签到。</p>
        <p>
          每个入门示例首次成功运行得 5 分。每道题首次完整看完一组动画得 3 分，首次通过得 10
          分，首次独立通过再加 10 分。到期后独立复习通过得 5 分。
        </p>
        <p>同一天反复提交同一题不会重复得分。中断签到会重新计算连续天数，已经拿到的积分和成就都保留。</p>
      </details>
    </main>
  )
}
