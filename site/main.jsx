/** @jsxImportSource ./localized */
import { t, locale, initialLocale, chooseLanguage } from './i18n'
import { stillLearning, dueChecks } from './checks/queue.js'
import { ladders, pathStep } from './ladders/index.js'
import React, { useState as use, useEffect as effect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  BookOpen,
  Code2,
  ChevronRight,
  ChevronDown,
  Check,
  Clock3,
  Search,
  Bookmark,
  RotateCcw,
  Download,
  Upload,
  Menu,
  X,
  Database,
  CheckCircle2,
  History,
} from 'lucide-react'
import {
  S,
  save,
  rec,
  P,
  all,
  topics,
  stages,
  core,
  paths,
  guide,
  difficulties,
  count,
  solved,
  next,
  related,
  pending,
  day,
  go,
  makeExam,
  handIn,
  key,
  backup,
  parseBackup,
} from './model.js'
const Checkpoint = React.lazy(() => import('./Checkpoint.jsx'))
const FirstLesson = React.lazy(() => import('./FirstLesson.jsx'))
const PythonCode = React.lazy(() => import('./PythonCode.jsx'))
function SavedCode({ code }) {
  return (
    <pre>
      <React.Suspense fallback={code}><PythonCode code={code} /></React.Suspense>
    </pre>
  )
}
const Workspace = React.lazy(() => import('./workspace.jsx'))
import './style.css'
import './appearance.css'
import './language.css'
import Appearance from './Appearance'
import Orbit from './Orbit'
import Progress, { ProgressStrip, RewardNotice } from './Progress'
import { Medal } from 'lucide-react'
import { House, PanelLeft, Orbit as Mark } from 'lucide-react'

const pad = (n) => String(n).padStart(2, '0')
const names = [
  '循环与列表',
  '字符串与哈希表',
  '排序、双指针与滑动窗口',
  '二分查找、栈与矩阵',
  '递归、回溯与搜索',
  '贪心与动态规划',
  '位运算与模拟',
]
const stagesList = names.map((title, i) => ({
  title,
  ps: i === 6 ? [213, 306, 231, 515].map((n) => P[n]) : core.filter((p) => p.stage === i + 1),
}))
function Meter({ ps }) {
  return (
    <div className="meter">
      <i style={{ width: (100 * count(ps)) / ps.length + '%' }} />
    </div>
  )
}
function Home() {
  const [p, why, mode] = next(),
    first = !S.last && !S.fixed
  const today = Date.now()
  const stats = [
    ['独立通过', all.filter((p) => solved(p.n) && !rec(p.n).assisted).length],
    ['待复习', pending().length + dueChecks(S.checks).length],
  ]
  return (
    <main className="wrap home">
      <div className="homeTop flex between">
        <span>CMP245　/　算法自习室</span>
        <a className="textLink" href="#bank">
          <Search /> 搜索题库
        </a>
      </div>
      <section className="hero">
        <div>
          <div className="over">
            <span className="pin" />
            {first
              ? 'PYTHON 入门'
              : mode === 'redo'
                ? '回顾练习　/　' + p.id.toUpperCase()
                : '继续学习　/　' + p.id.toUpperCase()}
          </div>
          <h1>
            {first ? (
              <>
                从第一行 <em>Python</em> 开始
              </>
            ) : (
              p.title
            )}
          </h1>
          <p>{why}</p>
          <div className="flex gap">
            <a className="btn primary" href={'#p/' + p.n + '/' + mode}>
              {first ? '开始学习' : mode === 'redo' ? '重新练习' : '继续学习'}
              <ArrowRight />
            </a>
            <a className="textLink" href={first ? '#bank' : '#p/' + p.n + '/learn'}>
              {first ? '直接刷题' : '动画讲解'}
              <ChevronRight />
            </a>
          </div>
        </div>
        <Orbit />
      </section>
      {S.extras?.strip && <ProgressStrip />}
      <div className="columns">
        <section>
          <div className="sectionhead">
            <h2>学习路径</h2>
            <a className="textLink" href="#courses">
              全部课程 <ArrowUpRight />
            </a>
          </div>
          <div className="list">
            {stagesList.map(({ ps, title }, i) => (
              <a key={i} className="stage" href={'#courses/' + i}>
                <span className="nr">{pad(i + 1)}</span>
                <strong>{title}</strong>
                <Meter ps={ps} />
                <small>
                  {count(ps)} / {ps.length}
                </small>
                <ChevronRight />
              </a>
            ))}
          </div>
        </section>
        <aside>
          <div className="sectionhead">
            <h2>学习进度</h2>
            <a className="ico" href="#review" aria-label="查看复习记录">
              <ArrowUpRight />
            </a>
          </div>
          <div className="sheet stat">
            <div className="muted">精选题 · 已通过</div>
            <div className="number">
              {count(core)} <small>/ 50</small>
            </div>
            <div className="ticks">
              {core.map((q) => (
                <a
                  key={q.n}
                  href={'#p/' + q.n}
                  aria-label={q.title}
                  title={q.title}
                  className={solved(q.n) ? 'filled' : q.n === p.n ? 'present' : ''}
                />
              ))}
            </div>
            <div className="stats">
              {stats.map(([k, v]) => (
                <a href="#review" key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </a>
              ))}
            </div>
            <div className="week">
              {Array.from({ length: 7 }, (_, i) => {
                const d = new Date(today)
                d.setDate(d.getDate() + i - 6)
                return (
                  <div key={i} title={day(d)}>
                    <small>{i === 6 ? '今天' : '日一二三四五六'[d.getDay()]}</small>
                    <span className={S.rewards['day:' + day(d)] ? 'met' : ''}>
                      {S.rewards['day:' + day(d)] ? <Check /> : d.getDate()}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
          <a className="sectionhead extra" href="#exam">
            <Clock3 />
            模拟考试 <small>8 题 · 90 分钟</small>
            <ChevronRight />
          </a>
        </aside>
      </div>
    </main>
  )
}
function Rows({ ps, review = false }) {
  if (!ps.length)
    return (
      <div className="empty">
        这里暂时没有题目。
        <a href="#bank">
          浏览题库 <ArrowRight />
        </a>
      </div>
    )
  return (
    <div className="list">
      {ps.map((p) => {
        const r = S.records[p.n] || {}
        return (
          <div key={p.n} className="item">
            <a
              href={
                '#p/' +
                p.n +
                (review ? '/' + (r.wrong ? pathStep(r.tab, p.n)?.route || 'problem' : 'redo') : '')
              }
              className="rowitem"
            >
              <span className={'rid ' + (r.wrong ? 'bad' : r.passed ? 'good' : '')}>
                {r.wrong ? <RotateCcw /> : r.passed ? <CheckCircle2 /> : null}
                {p.n}
              </span>
              <span className="problem-name">
                {p.title}
                <small>
                  {review
                    ? (r.wrong ? '有待修正' : r.assisted ? '借助提示通过' : '已独立通过') +
                      ' · ' +
                      (r.due <= Date.now() ? '现在复习' : day(r.due) + ' 复习')
                    : p.topics.join(' · ')}
                </small>
              </span>
              <span className={'lvl lv' + p.difficulty}>{difficulties[p.difficulty]}</span>
            </a>
            <a
              className="ico"
              title="动画讲解"
              aria-label={'动画讲解 ' + p.title}
              href={'#p/' + p.n + '/learn'}
            >
              <Play />
            </a>
            <button
              className={'ico ' + (r.star ? 'accent' : '')}
              aria-label={'收藏 ' + p.title}
              title="收藏"
              onClick={() => {
                rec(p.n).star = !r.star
                save(true)
              }}
            >
              <Bookmark fill={r.star ? 'currentColor' : 'none'} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
function Head({ label, title, children }) {
  return (
    <header className="pagehead">
      <div className="over">
        <span className="pin" />
        {label}
      </div>
      <h1>{title}</h1>
      {children}
    </header>
  )
}
function CoursePractice({ group, topic }) {
  const { ids } = ladders[group]
  const remaining = topic.ids.filter((n) => !ids.includes(n))
  return (
    <>
      <div className="stepRows">
        {ids.map((n, i) => {
          const r = S.records[n]
          return (
            <a key={n} href={'#p/' + n + '/path' + group}>
              <small>{['看例题', '试着写', P[n].difficulty === 6 ? '选做挑战' : '独立做'][i]}</small>
              <b>{P[n].title}</b>
              {r?.wrong ? (
                <small className="bad">有待修正</small>
              ) : r?.passed ? (
                <small>{r.assisted ? '借助提示' : r.firstSolo ? '新题独立通过' : '独立重做'}</small>
              ) : (
                <ChevronRight />
              )}
            </a>
          )
        })}
      </div>
      <a className="textLink checkStart" href={'#check/' + group}>
        换个输入，试两题 <ArrowRight />
      </a>
      {!!remaining.length && (
        <details className="morePractice">
          <summary>
            另外 {remaining.length} 道练习
            <ChevronDown />
          </summary>
          <Rows ps={remaining.map((n) => P[n])} />
        </details>
      )}
    </>
  )
}
function Courses({ arg, topic }) {
  const [filter, set] = use('全部')
  const target = useRef(null)
  effect(() => {
    if (arg !== 'topic' || !target.current) return
    target.current.open = true
    target.current.querySelector('summary')?.focus({ preventScroll: true })
    target.current.scrollIntoView({ block: 'start' })
  }, [arg, topic])
  if (arg != null && Object.hasOwn(stagesList, arg) && typeof stagesList[arg] === 'object') {
    const { title, ps } = stagesList[arg]
    return (
      <main className="wrap narrow">
        <Head label={'学习路径 / ' + pad(+arg + 1)} title={title}>
          <a className="textLink" href="#courses">
            全部课程 <ArrowUpRight />
          </a>
        </Head>
        <div className="flex between line">
          <span>练习顺序 · {ps.length} 题</span>
          <a className="btn primary" href={'#p/' + (ps.find((p) => !solved(p.n)) || ps[0]).n + '/learn'}>
            开始推演 <Play />
          </a>
        </div>
        <Rows ps={ps} />
      </main>
    )
  }
  return (
    <main className="wrap">
      <Head label="课程 / COURSES" title="算法自学">
        <p>挑一个想学的算法。先看例题，弄懂每一步，再关掉讲解自己写一道。</p>
        <a className="textLink checkStart" href="#check">
          随手练三题 <ArrowRight />
        </a>
      </Head>
      <div className="columns course">
        <section>
          <div className="flex between">
            <h2>Python 入门</h2>
            <a className="textLink" href="#p/115/start">
              第一课 <ArrowUpRight />
            </a>
          </div>
          <div className="list">
            {[...new Set(guide.map((g) => g.n))].map((n) => (
              <a className="stage guideRow" key={n} href={'#p/' + n + '/guide'}>
                <span className="nr">{n}</span>
                <div>
                  <b>{P[n].title}</b>
                  <small>
                    {guide
                      .filter((g) => g.n === n)
                      .map((g) => g.title)
                      .join(' · ')}
                  </small>
                </div>
                <ChevronRight />
              </a>
            ))}
          </div>
          <div className="sectionhead line">
            <h2>算法专题</h2>
            <select aria-label="筛选专题" value={filter} onChange={(e) => set(e.target.value)}>
              {['全部', ...topics].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {paths
            .filter((t) => filter === '全部' || t.topic === filter)
            .map((t) => (
              <details
                key={t.title}
                className="topic"
                ref={arg === 'topic' && String(paths.indexOf(t)) === topic ? target : null}
              >
                <summary>
                  <div>
                    <small>{t.topic}</small>
                    <strong>{t.title}</strong>
                  </div>
                  <span>{new Set([...t.ids, ...ladders[paths.indexOf(t)].ids]).size} 题</span>
                  <ChevronDown />
                </summary>
                <p>{t.why}</p>
                <CoursePractice group={paths.indexOf(t)} topic={t} />
              </details>
            ))}
        </section>
        <aside>
          <h2>按阶段学习</h2>
          {stagesList.map(({ title, ps }, i) => (
            <a key={title} href={'#courses/' + i} className="stage short">
              <span className="nr">{pad(i + 1)}</span>
              <b>{title}</b>
              <ChevronRight />
            </a>
          ))}
        </aside>
      </div>
    </main>
  )
}
function Bank({ review = false }) {
  const [q, Q] = use(''),
    [tag, T] = use('全部知识点'),
    [lvl, L] = use('全部难度'),
    [tab, B] = use(0)
  const mistakes = review && stillLearning(S.checks)
  const checksDue = review && dueChecks(S.checks).length
  const cats = review
    ? ['待复习', '曾做错', '借助提示', '全部记录']
    : ['全部', '精选 50', '已收藏', '未通过', '已通过']
  const ps = (
    review
      ? all.filter((p) => S.records[p.n]?.attempts).sort((a, b) => rec(a.n).due - rec(b.n).due)
      : tab === 1
        ? core
        : all.slice().sort((a, b) => a.n - b.n)
  ).filter((p) => {
    const r = S.records[p.n] || {}
    return (
      [p.id, p.title, p.method, ...p.topics, ...p.tags]
        .flatMap((x) => [x, t(x)])
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (tag === '全部知识点' || p.topics.includes(tag)) &&
      (lvl === '全部难度' || difficulties[p.difficulty] === lvl) &&
      (review
        ? [r.due <= Date.now(), r.hadError, r.assisted, true]
        : [true, true, r.star, !r.passed, r.passed])[tab]
    )
  })
  return (
    <main className="wrap narrow">
      <Head
        label={review ? 'REVIEW / 间隔复习' : 'PRACTICE / CMP245'}
        title={review ? '复习与错题' : '练习题库'}
      >
        {review ? (
          <>
            <p>
              编程题做错后可以马上重写。看过解法，明天再写一次。独立通过后，间隔逐步延长到 3、7、14、30 天。
            </p>
            {!!mistakes.length && (
              <a className="textLink checkStart" href="#check/review">
                随手练 ·{' '}
                {checksDue
                  ? '今天复习 ' + checksDue + ' 题'
                  : '重看 ' + mistakes.length + ' 道错题，明天复习'}{' '}
                <ArrowRight />
              </a>
            )}
          </>
        ) : (
          <p>164 道课程题，2 道补充练习。已通过 {count(all)} 道。</p>
        )}
      </Head>
      <div className="flex filters">
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="搜索题目"
            placeholder="按题号、题名或方法搜索"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        {[
          ['全部知识点', topics, tag, T],
          ['全部难度', Object.values(difficulties), lvl, L],
        ].map(([name, values, x, f]) => (
          <select aria-label={name} key={name} value={x} onChange={(e) => f(e.target.value)}>
            {[name, ...values].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div className="flex between">
        <div className="tabs">
          {cats.map((c, i) => (
            <button key={c} className={tab === i ? 'active' : ''} onClick={() => B(i)}>
              {c}
            </button>
          ))}
        </div>
        <small>{ps.length} 题</small>
      </div>
      {review && !ps.length && tab === 0 && !q && tag === '全部知识点' && lvl === '全部难度' ? (
        <div className="empty">
          现在没有到期的编程题。
          <a href="#bank">
            去做新题 <ArrowRight />
          </a>
        </div>
      ) : (
        <Rows ps={ps} review={review} />
      )}
    </main>
  )
}
function Exam() {
  const [confirm, C] = use(false)
  return (
    <main className="wrap narrow">
      <Head label="MOCK EXAM / CMP245" title="限时模拟">
        <p>90 分钟内独立完成 8 道题。按最近一次完整提交的通过比例计分，每题等权，未提交计零分。</p>
      </Head>
      <div className="sheet examcard">
        <Clock3 />
        <h2>一套新试卷</h2>
        <p>入门、基础、进阶各 2 题，提高和困难各 1 题。挑战题保留在日常练习中。</p>
        <p>开考后计时无法暂停，刷新或离开页面也会继续。草稿独立保存，交卷后可以查看参考解和逐步讲解。</p>
        <button
          className="btn primary"
          onClick={() => {
            if (confirm) {
              makeExam()
              go('test')
            } else C(true)
          }}
        >
          {confirm ? '确认开始计时' : '开始模拟'}
          <ArrowRight />
        </button>
        {confirm && (
          <button className="btn" onClick={() => C(false)}>
            取消
          </button>
        )}
      </div>
      {S.history.length > 0 && <h2 className="line">历史试卷</h2>}
      {S.history.map((h, i) => (
        <details open={i === 0} key={h.date} className="topic">
          <summary>
            <b>{new Date(h.date).toLocaleString(locale)}</b>
            <strong>{h.score.toFixed(1)} 分</strong>
            <ChevronDown />
          </summary>
          {h.ids.map((n) => (
            <details key={n} className="record">
              <summary>
                <b>
                  {n}　{P[n].title}
                </b>
                <span>{(h.scores[n] || 0).toFixed(0)} 分</span>
                <ChevronDown />
              </summary>
              <p>最后提交</p>
              {h.submitted[n] ? <SavedCode code={h.submitted[n]} /> : <pre>未提交</pre>}
              {h.drafts[n] !== h.submitted[n] && h.drafts[n] && (
                <>
                  <p>最后草稿</p>
                  <SavedCode code={h.drafts[n]} />
                </>
              )}
              <a className="btn" href={'#p/' + n + '/learn'}>
                复盘与讲解 <ArrowRight />
              </a>
            </details>
          ))}
        </details>
      ))}
    </main>
  )
}
function Data() {
  let previous
  try {
    previous = localStorage.getItem(key + '.previous')
  } catch {}
  const [preview, V] = use(null),
    [msg, M] = use('')
  function load(str) {
    try {
      V(parseBackup(str))
      M('')
    } catch {
      V(null)
      M('无法读取这份文件，请选择从步序导出的完整 JSON 文件。')
    }
  }
  function apply() {
    try {
      localStorage.setItem(key + '.previous', JSON.stringify(S))
      localStorage.setItem(key, JSON.stringify(preview))
      location.reload()
    } catch {
      M('空间不足，导入已停止。请先导出当前数据。')
    }
  }
  return (
    <main className="wrap narrow">
      <Head label="LOCAL DATA / 单设备" title="我的学习数据">
        <p>保存在当前浏览器中。换设备、切换网址或清理浏览器数据前，请先导出备份。</p>
      </Head>
      <div className="sheet examcard">
        <h2>
          {count(all)} 道已通过 · {S.history.length} 次模拟
        </h2>
        <p>备份包括代码、收藏、复习记录、随手练、难度设置、积分、签到和最近 8 份考卷。</p>
        <div className="flex gap wrapline">
          <button className="btn primary" onClick={backup}>
            <Download />
            导出进度
          </button>
          <label className="btn filebutton">
            <Upload />
            导入备份
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                let file = e.target.files[0]
                e.target.value = ''
                if (file) load(file.size > 5e6 ? '' : await file.text())
              }}
            />
          </label>
          {previous && (
            <button className="btn" onClick={() => load(previous)}>
              恢复上次导入前的状态
            </button>
          )}
        </div>
        {preview && (
          <div className="note">
            <b>
              预览 · {Object.values(preview.records).filter((r) => r.passed).length} 道已通过，
              {preview.history.length} 次模拟，{Object.keys(preview.checks).length} 道随手练
            </b>
            <p>导入将替换当前记录。系统会先保留一份本机备份。</p>
            <button className="btn primary" onClick={apply}>
              确认导入
            </button>{' '}
            <button className="btn" onClick={() => V(null)}>
              取消
            </button>
          </div>
        )}
        {msg && <p role="alert">{msg}</p>}
      </div>
      <h2 className="line">进度如何计算</h2>
      <p>
        提交的代码要通过所有测试。看过动画、提示或题解后再提交，会记作借助提示通过。想自己重写，点“独立重练”，旧稿会保留。
      </p>
      <p>Python 在当前设备运行。测试数据可供学习，不适合保密考试。请勿运行来源不明的代码。</p>
    </main>
  )
}
const icons = [House, BookOpen, Code2, History, Clock3, Medal]
const nav = [
  ['home', '学习台'],
  ['courses', '课程'],
  ['bank', '题库'],
  ['review', '复习'],
  ['exam', '模拟考'],
  ['progress', '学习看板'],
]
function App() {
  const [mini, setMini] = use(false)
  const [hash, H] = use(location.hash),
    [, refresh] = use(0),
    [menu, M] = use(false),
    [error, E] = use(false),
    [time, T] = use(Date.now())
  const [page = 'home', arg, tab] = (hash.slice(1) || 'home').split('/')
  const section = page === 'check' ? (arg === 'review' ? 'review' : 'courses') : page
  const reviewCount = pending().length + dueChecks(S.checks).length
  const exam = S.exam
  effect(() => {
    function change() {
      H(location.hash)
      M(false)
      window.scrollTo(0, 0)
    }
    function update() {
      refresh((x) => x + 1)
    }
    function failed() {
      E(true)
    }
    // Refresh the date even when a saved tab is still open the next day.
    let rollover
    function refreshDate() {
      clearTimeout(rollover)
      const midnight = new Date(Date.now())
      midnight.setHours(24, 0, 0, 0)
      rollover = setTimeout(
        () => {
          update()
          refreshDate()
        },
        Math.max(1, midnight.getTime() - Date.now()),
      )
    }
    refreshDate()
    window.addEventListener('pageshow', update)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('hashchange', change)
    window.addEventListener('study', update)
    window.addEventListener('saveFailed', failed)
    return () => {
      clearTimeout(rollover)
      window.removeEventListener('pageshow', update)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('hashchange', change)
      window.removeEventListener('study', update)
      window.removeEventListener('saveFailed', failed)
    }
  }, [])
  effect(() => {
    if (!exam) return
    const tick = () => {
      if (Date.now() >= exam.until) handIn()
      else T(Date.now())
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [exam])
  const n = exam ? exam.ids[exam.index] : +arg,
    p = exam || page === 'p' ? P[n] : null
  const secs = exam ? Math.ceil((exam.until - time) / 1000) : 0
  effect(() => {
    document.title =
      t(p?.title || (page === 'check' && '随手练') || nav.find((x) => x[0] === page)?.[1] || '学习台') +
      ' · ' +
      t('步序') +
      ' CMP245'
  }, [page, p, locale])
  return (
    <div className={(p ? 'isWork' : 'isSite') + (mini ? ' condensed' : '')}>
      {!p && (
        <aside className="side">
          <div className="flex between sideTop">
            <a href="#home" className="brand" aria-label="步序首页">
              <Mark />
              步序
            </a>
            <button className="ico" aria-label="收放侧栏" onClick={() => setMini(!mini)}>
              <PanelLeft />
            </button>
          </div>
          <div className="links">
            {nav.map(([id, title], j) => {
              const Icon = icons[j]
              return (
                <a
                  key={id}
                  href={'#' + id}
                  title={title}
                  className={'sideLink ' + (section === id ? 'selected' : '')}
                >
                  <Icon />
                  <span>{title}</span>
                  {id === 'review' && reviewCount > 0 && <small>{reviewCount}</small>}
                </a>
              )
            })}
          </div>
          <div className="recent">
            {S.last && <small>最近学习</small>}
            {Array.from(
              new Set([
                S.last,
                ...Object.keys(S.records)
                  .map(Number)
                  .filter((n) => rec(n).visited)
                  .sort((a, b) => rec(b).visited - rec(a).visited),
              ]),
            )
              .filter((n) => P[n])
              .slice(0, 5)
              .map((n) => (
                <a key={n} href={'#p/' + n + '/' + (rec(n).tab || 'problem')}>
                  {P[n].title}
                </a>
              ))}
          </div>
          <div className="sideBottom">
            <Appearance wide />
            <a className="sideLink" href="#data" title="备份与恢复">
              <Database />
              <span>学习数据</span>
            </a>
          </div>
        </aside>
      )}
      <div className={'top ' + (p ? 'wide' : '')}>
        <div>
          <a href="#home" className="brand" aria-label="步序首页">
            <Mark />
            步序 <small>CMP245</small>
          </a>
          {exam ? (
            <>
              <div className="flex gap clock">
                <Clock3 />
                {pad(Math.floor(secs / 60))}:{pad(secs % 60)}
              </div>
              <button
                className="btn primary"
                onClick={() => {
                  if (window.__examBusy) {
                    window.alert(t('请等当前提交结束后再交卷。'))
                    return
                  }
                  if (window.confirm(t('现在交卷？只计算已提交的版本。'))) handIn()
                }}
              >
                交卷
              </button>
            </>
          ) : (
            <>
              <nav className={menu ? 'show' : ''}>
                {nav.map(([id, title]) => (
                  <a
                    key={id}
                    className={section === id || (p && id === 'bank') ? 'current' : ''}
                    href={'#' + id}
                    onClick={() => M(false)}
                  >
                    {title}
                  </a>
                ))}
              </nav>
              <div className="flex gap">
                <Appearance />
                <a className="ico" href="#bank" title="搜索题库" aria-label="搜索题库">
                  <Search />
                </a>
                <a className="ico" title="备份与恢复" aria-label="备份与恢复" href="#data">
                  <Database />
                </a>
                <button
                  className="ico mobile"
                  aria-label="导航"
                  aria-expanded={menu}
                  onClick={() => M(!menu)}
                >
                  {menu ? <X /> : <Menu />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {error && (
        <div role="alert" className="warning">
          本机存储空间不足或不可用。请先 <button onClick={backup}>导出进度</button>。
        </div>
      )}
      {p ? (
        <React.Suspense fallback={<div className="empty">正在加载…</div>}>
          {!exam && n === 115 && ['start', 'list'].includes(tab) ? (
            <FirstLesson key={tab} list={tab === 'list'} />
          ) : (
            <Workspace
              key={(exam ? 'test' : 'practice') + n + tab}
              p={p}
              exam={exam}
              initial={exam ? 'problem' : tab}
            />
          )}
        </React.Suspense>
      ) : page === 'courses' ? (
        <Courses key={hash} arg={arg} topic={tab} />
      ) : page === 'check' ? (
        <React.Suspense fallback={<div className="empty">正在加载…</div>}>
          <Checkpoint key={hash} mode={arg} />
        </React.Suspense>
      ) : page === 'bank' || page === 'review' ? (
        <Bank key={page} review={page === 'review'} />
      ) : page === 'exam' ? (
        <Exam />
      ) : page === 'progress' ? (
        <Progress />
      ) : page === 'data' ? (
        <Data />
      ) : (
        <Home />
      )}
      <RewardNotice />
      {!p && (
        <footer className="wrap">
          <a href="https://github.com/MochiaoChen/buxu" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="#data">
            <Database /> 本机保存 · 导入与导出
          </a>
        </footer>
      )}
    </div>
  )
}
async function start() {
  try {
    await chooseLanguage(initialLocale(), false)
  } catch {
    await chooseLanguage('zh-CN', false)
  }
  createRoot(document.getElementById('root')).render(<App />)
}
start()
