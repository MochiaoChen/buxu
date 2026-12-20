/** @jsxImportSource ./localized */
import { t, locale } from './i18n'
import React, { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Play,
  Pause,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Shuffle,
  Lightbulb,
  Code2,
  ChevronUp,
  Bookmark,
  Share2,
  LoaderCircle,
  ScanEye,
  Maximize2,
  Minimize2,
  History,
  SquareTerminal,
  X,
} from 'lucide-react'
import { basicSetup } from 'codemirror'
import { beginnerCompletion } from './completion'
import { StateEffect, StateField, Compartment } from '@codemirror/state'
import { EditorView, keymap, Decoration } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import Motion from './Motion'
import { LanguageChoice } from './Appearance'
import './theatre.css'
import PythonCode, { pythonLines } from './PythonCode'
import { editorStyle } from './editorStyle'
import Geometry from './Geometry'
import a from './lessons/one'
import b from './lessons/two'
import c from './lessons/three'
import d from './lessons/advanced'
import {
  P,
  S,
  rec,
  save,
  related,
  coach,
  guide,
  note,
  earn,
  training,
  solved,
  difficulties,
  go,
  paths,
} from './model'
import { run, warmup } from './engine'
import basicGoals from './goals/basic'
import middleGoals from './goals/middle'
import upperGoals from './goals/upper'
import { extraGoals, extraLessons } from './extraPractice'
import { pathStep } from './ladders/index'
import Sampling from './Sampling'
const goals = { ...basicGoals, ...middleGoals, ...upperGoals, ...extraGoals }
const L = { ...a, ...b, ...c, ...d, ...extraLessons }
const traceLine = StateEffect.define()
const traceDecoration = StateField.define({
  create: () => Decoration.none,
  update(value, tr) {
    if (tr.docChanged) return Decoration.none
    for (const e of tr.effects)
      if (e.is(traceLine))
        return e.value == null
          ? Decoration.none
          : Decoration.set([Decoration.line({ class: 'codeFocus' }).range(e.value)])
    return value
  },
  provide: (field) => EditorView.decorations.from(field),
})
function MD({ text }) {
  return (
    <div className="md" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(t(text))) }} />
  )
}
function Editor({ initial, onChange, action, editorRef }) {
  const root = useRef(null),
    fn = useRef()
  const [label] = useState(() => new Compartment())
  const editorLabel = () => EditorView.contentAttributes.of({ 'aria-label': t('Python 代码编辑器') })
  fn.current = { onChange, action }
  useEffect(() => {
    const e = new EditorView({
      doc: initial,
      parent: root.current,
      extensions: [
        basicSetup,
        beginnerCompletion,
        traceDecoration,
        editorStyle,
        python(),
        indentUnit.of('    '),
        EditorView.lineWrapping,
        label.of(editorLabel()),
        EditorView.contentAttributes.of({
          spellcheck: 'false',
          autocapitalize: 'off',
          autocorrect: 'off',
        }),
        keymap.of([
          indentWithTab,
          {
            key: 'Mod-Enter',
            run: () => {
              fn.current.action()
              return true
            },
          },
        ]),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) fn.current.onChange(u.state.doc.toString())
        }),
      ],
    })
    editorRef.current = e
    return () => {
      editorRef.current = null
      e.destroy()
    }
  }, [])
  useEffect(() => {
    editorRef.current?.dispatch({ effects: label.reconfigure(editorLabel()) })
  }, [locale])
  return <div className="editor" ref={root} />
}
function Controls({ n, i, seek, play, set, duration = 2000 }) {
  const [speed, V] = useState(1)
  useEffect(() => {
    if (!play) return
    if (i >= n - 1) {
      set(false)
      return
    }
    const t = setTimeout(() => seek(i + 1), duration / speed)
    return () => clearTimeout(t)
  }, [play, i, n, speed, duration])
  function jump(x) {
    set(false)
    seek(x)
  }
  return (
    <div className="controls" style={{ '--played': (100 * i) / Math.max(1, n - 1) + '%' }}>
      <input
        type="range"
        min="0"
        max={n - 1}
        value={i}
        aria-label="步骤"
        aria-valuetext={`第 ${i + 1} 步，共 ${n} 步`}
        onChange={(e) => jump(+e.target.value)}
      />
      <div className="flex between">
        <div className="flex">
          <button className="ico" aria-label="上一帧" disabled={!i} onClick={() => jump(i - 1)}>
            <ChevronLeft />
          </button>
          <button
            className="ico round"
            title={play ? '暂停' : i === n - 1 ? '从头播放' : '播放'}
            aria-label={play ? '暂停' : '播放'}
            onClick={() => {
              if (i === n - 1) seek(0)
              set(!play)
            }}
          >
            {play ? <Pause /> : i === n - 1 ? <RotateCcw /> : <Play fill="currentColor" />}
          </button>
          <button className="ico" aria-label="下一帧" disabled={i === n - 1} onClick={() => jump(i + 1)}>
            <ChevronRight />
          </button>
        </div>
        <span className="mono">
          {i + 1} / {n}
        </span>
        <button
          className="speed"
          title="播放速度"
          onClick={() => V(speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? 0.5 : 1)}
        >
          {speed}×
        </button>
      </div>
    </div>
  )
}
function Source({ p, line, follow = false }) {
  const box = useRef()
  const lines = React.useMemo(() => pythonLines(p.ref), [p.ref])
  useEffect(() => {
    if (!follow) return
    const el = box.current,
      hot = el.querySelector('.highlight')
    if (hot) el.scrollTop = hot.offsetTop - el.clientHeight / 2
  }, [line, follow])
  return (
    <div className="source" ref={box}>
      {lines.map((l, i) => (
        <div key={i} className={i + 1 === line ? 'highlight' : ''}>
          <span>{i + 1}</span>
          <span className="lineText">{l}</span>
        </div>
      ))}
    </div>
  )
}
function Player({ p, practice, track }) {
  const studio = location.hash.endsWith('/studio')
  function enlarge(on) {
    G(on)
    if (!track) history.replaceState(null, '', '#p/' + p.n + (on ? '/studio' : '/learn'))
  }
  const [i, I] = useState(0),
    [v, V] = useState(0),
    [show, F] = useState(false),
    [full, G] = useState(studio || (track?.pos === 0 && innerWidth >= 970))
  const lesson = React.useMemo(() => L[p.n](v), [p.n, v])
  const { frames } = lesson,
    f = frames[i]
  const [focusCode, watch] = useState(false)
  const [playing, setPlaying] = useState(false)
  const pane = useRef()
  const swipe = useRef()
  const step = (offset) => {
    setPlaying(false)
    I((j) => Math.max(0, Math.min(frames.length - 1, j + offset)))
  }
  useEffect(() => {
    if (!full) return
    const root = pane.current
    const saved = document.activeElement
    const scrolling = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const dimmed = []
    for (let node = root; node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (
          sibling !== node &&
          sibling instanceof HTMLElement &&
          !sibling.inert &&
          sibling.tagName !== 'SCRIPT'
        ) {
          sibling.inert = true
          dimmed.push(sibling)
        }
      }
    }
    root.scrollTop = 0
    root.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = scrolling
      dimmed.forEach((el) => {
        el.inert = false
      })
      if (saved?.isConnected) saved.focus({ preventScroll: true })
    }
  }, [full])
  useEffect(() => {
    const pause = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', pause)
    return () => document.removeEventListener('visibilitychange', pause)
  }, [])
  function toggleCode() {
    watch(!focusCode)
    if (!focusCode && innerWidth < 970) {
      setPlaying(false)
      requestAnimationFrame(() =>
        pane.current?.querySelector('.companion')?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
  const example = track?.pos === 0 && (
    <div className="worked">
      <b>再看一个例子</b>
      <p>{track.example}</p>
      <a className="textLink" href={track.href}>
        下一题 · {P[track.next].title} <ArrowRight />
      </a>
    </div>
  )
  const seen = useRef([new Set(), new Set()])
  useEffect(() => {
    const viewed = seen.current[v]
    viewed.add(i)
    if (i === frames.length - 1 && viewed.size === frames.length) earn('看完一题', 'watch:' + p.n)
  }, [i, v, frames.length, p.n])
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape' && full) return enlarge(false)
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        e.target.closest('textarea,input,select,.cm-editor,dialog,[contenteditable=true]')
      )
        return
      if (!full && !pane.current?.contains(e.target)) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        step(e.key === 'ArrowLeft' ? -1 : 1)
      } else if (e.code === 'Space' && !e.target.closest('button,a,summary')) {
        e.preventDefault()
        if (i === frames.length - 1) I(0)
        setPlaying((x) => !x)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [full, frames.length, i])
  const labels =
    p.n === 121
      ? `连续取 ${frames[0].rows[0].hot.length} 个数，哪一组的平均数最大？`
      : p.n === 632
        ? `满 ${frames.at(-1).rows[0].hot[0]} 分就停，最后不超过 ${frames[0].rows[0].cells.at(-1)} 分的概率是多少？`
        : goals[p.n]
  return (
    <section
      ref={pane}
      className={'lesson theatre' + (full ? ' bigplay' : '') + (focusCode ? ' withCode' : '')}
      data-algo={p.n}
      tabIndex={full ? -1 : undefined}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      aria-label={p.title + ' · 动画讲解'}
    >
      <div className="flex between playerHead">
        <b>
          {full ? (
            <>
              <span>{p.id.toUpperCase()}</span> {track ? paths[track.idx].title : p.method}
            </>
          ) : track ? (
            paths[track.idx].title
          ) : (
            p.method
          )}
        </b>
        <div className="flex">
          <button
            className="textLink"
            title="切换示例"
            onClick={() => {
              setPlaying(false)
              I(0)
              V(1 - v)
            }}
          >
            <Shuffle />
            样例 {v ? 'B' : 'A'}
          </button>
          {full && <LanguageChoice compact onFocus={() => setPlaying(false)} />}
          <button
            className="ico"
            aria-label="放大或还原"
            title={full ? '退出全屏' : '全屏推演'}
            onClick={() => enlarge(!full)}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </div>
      <p className="aim" key={labels}>
        {labels}
      </p>
      <div className="studio">
        <div className="diagram" aria-label="按左右方向键逐步查看，空格播放或暂停" tabIndex={0}>
          <div
            className="visualStage"
            key={v}
            onClickCapture={(e) => {
              if (e.target.closest('button,[role=button]')) setPlaying(false)
            }}
            onKeyDownCapture={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('button,[role=button]'))
                setPlaying(false)
            }}
            onTouchStart={(e) => {
              const row = e.target.closest('.rows')
              swipe.current =
                e.touches.length === 1 && !(row && row.scrollWidth > row.clientWidth + 2)
                  ? e.touches[0]
                  : null
            }}
            onTouchCancel={() => {
              swipe.current = null
            }}
            onTouchEnd={(e) => {
              const start = swipe.current
              swipe.current = null
              if (!start || e.touches.length) return
              const dx = e.changedTouches[0].clientX - start.clientX
              const dy = e.changedTouches[0].clientY - start.clientY
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.8) step(dx < 0 ? 1 : -1)
            }}
          >
            {f.points && [701, 702].includes(p.n) ? (
              <Sampling p={p} i={i} frame={f} frames={frames} />
            ) : (
              <Motion p={p} i={i} v={v} frame={f} frames={frames} />
            )}
          </div>
          <div className="captionSpace">
            <div className="explain" aria-live="polite" aria-atomic="true" key={v + '-' + i}>
              <b>{f.title}</b>
              <p>{f.text}</p>
            </div>
            {['en', 'ja'].includes(locale) &&
              frames.map((step, k) => (
                <div className="reserveCaption" key={'reserve' + k} aria-hidden="true">
                  <b>{step.title}</b>
                  <p>{step.text}</p>
                </div>
              ))}
          </div>
          <Controls
            key={'control' + v}
            n={frames.length}
            i={i}
            seek={I}
            play={playing}
            set={setPlaying}
            duration={Math.min(
              8200,
              Math.max(2800, (t(f.title).length + t(f.text).length) * (locale === 'en' ? 54 : 105)),
            )}
          />
        </div>
        {focusCode && (
          <div className="companion">
            <div className="flex between">
              <h3>参考实现</h3>
              <button className="textLink" onClick={toggleCode}>
                隐藏代码 <X />
              </button>
            </div>
            <Source p={p} line={f.line} follow />
          </div>
        )}
      </div>
      <div className="lessonActions">
        <button className="textLink" aria-expanded={focusCode} onClick={toggleCode}>
          <Code2 />
          {focusCode ? '收起代码' : '跟着代码看'}
        </button>
        <button className="btn primary" onClick={practice}>
          {example ? '自己写这道题' : '回到练习'} <ArrowRight />
        </button>
      </div>
      <div className="afterLesson">
        {example}
        <details>
          <summary>
            解题思路 <ChevronDown />
          </summary>
          <p className="idea">{lesson.idea}</p>
          <h3>常见误区</h3>
          <p>{lesson.trap}</p>
          <h3>复杂度</h3>
          <p>{lesson.cost}</p>
        </details>
        <div className="predictionBox">
          <h3>停下来想一想</h3>
          <p>{p.question}</p>
          <textarea
            className="prediction"
            rows="2"
            aria-label="我的预测"
            placeholder="你觉得下一步会怎样？为什么？"
            defaultValue={rec(p.n).prediction || ''}
            onChange={(e) => {
              rec(p.n).prediction = e.target.value
              save()
            }}
          />
          <button className="textLink" onClick={() => F(!show)}>
            {show ? '收起' : '看解答'}
            <ChevronDown />
          </button>
          {show && <p>{lesson.answer}</p>}
        </div>
      </div>
    </section>
  )
}
const diagnoses = {
  IndentationError: '看一下报错行前面的空格。def、if、for 或 while 后面的第一行要往里缩进，通常用 4 个空格。',
  TabError: '混用了制表符和空格。请用统一的 4 个空格缩进。',
  SyntaxError: '先看报错行和上一行。冒号漏了吗？括号和引号都成对吗？',
  NameError: '检查变量是否已经赋值，名称拼写和大小写是否一致。',
  TypeError: '检查参与运算的值是什么类型，调用函数时参数是否正确。',
  IndexError: '下标越界了。长度为 n 的列表，最后一个正向下标是 n − 1。',
  ValueError: '这个值不符合函数的要求。核对转换目标和输入格式。',
  KeyError: '这个键还没有加入字典。试试先检查键是否存在。',
  ZeroDivisionError: '检查除数变成零的条件。',
  AttributeError: '对象没有这个属性或方法。检查它的实际类型。',
  EOFError: '这里不需要 input()。直接读取函数的参数。',
  UnboundLocalError: '有一处先用了变量，后面才给它赋值。看一下 if 条件不成立时会发生什么。',
}
function ErrorText({ err }) {
  if (!err) return null
  const hint = Object.entries(diagnoses).find(([k]) => err.includes(k))?.[1]
  return (
    <div className="error">
      {hint && <p>{hint}</p>}
      <pre>{err}</pre>
    </div>
  )
}
function Trace({ data, focus }) {
  const [play, set] = useState(false)
  const [i, I] = useState(0),
    f = data.trace[i]
  useEffect(() => {
    focus(f.line)
    return () => focus(0)
  }, [f.line])
  return (
    <div className="trace">
      <div className="flex between">
        <b>
          执行回放 · {f.func} · 第 {f.line} 行
        </b>
        <small>{data.trace.length === 160 ? '仅展示前 160 步' : '语句执行前的变量'}</small>
      </div>
      <pre><PythonCode code={data.code} line={f.line} /></pre>
      <div className="flex wrapline">
        {Object.entries(f.vars).map(([k, x]) => (
          <code className={i && data.trace[i - 1].vars[k] !== x ? 'change' : ''} key={k}>
            {k} = {x}
          </code>
        ))}
      </div>
      <Controls play={play} set={set} n={data.trace.length} i={i} seek={I} />
    </div>
  )
}
function Result({ data, p, debug, exam, change, focus, track }) {
  const cs = data.cases || [],
    [idx, J] = useState(
      Math.max(
        0,
        cs.findIndex((c) => c.status !== 'ok'),
      ),
    ),
    c = cs[idx]
  const auto = !exam && data.mode === 'all' && !data.infrastructure && training(p.n)
  const plan =
    auto && data.passed && track?.next
      ? {
          p: P[track.next],
          level: P[track.next].difficulty,
          href: track.href,
          reason: track.pos === 0 ? '接下来只给一个提示。' : '下一题先自己写，卡住了再打开提示。',
        }
      : auto
  const suggest = plan && (data.passed || rec(p.n).misses >= 2)
  const advice = !exam && !track && !data.passed && data.mode === 'all' && coach(p.n)
  const passed = cs.filter((x) => x.status === 'ok').length
  return (
    <div>
      <ErrorText err={data.error} />
      {suggest && !data.passed && (
        <div className="nextPlan">
          {plan.reason}{' '}
          <a href={plan.href}>
            练习 {plan.p.n} · {plan.p.title} →
          </a>
        </div>
      )}
      {advice && (
        <div className="flex gap line">
          {advice.href ? (
            <a className="textLink accent" href={advice.href}>
              {advice.text}
              <ArrowRight />
            </a>
          ) : (
            <button className="textLink accent" onClick={() => change(advice.tab)}>
              {advice.text}
              <ArrowRight />
            </button>
          )}
        </div>
      )}
      {data.mode === 'try' && !data.error && <b className="good">运行完成</b>}
      {(data.stdout || (data.mode === 'try' && !data.error)) && (
        <pre>{data.stdout || t('没有输出。可以用 print() 查看结果。')}</pre>
      )}
      {data.trace?.length > 0 && <Trace data={data} focus={focus} />}
      {c && (
        <>
          <div className="flex between resulttitle">
            <b className={data.passed ? 'good' : 'bad'}>
              {data.passed ? (data.mode === 'all' ? '全部通过' : '运行通过') : '未通过'}　{passed} /{' '}
              {cs.length}
            </b>
            {data.passed && data.mode === 'all' && !exam ? (
              <a className="textLink" href={plan.href}>
                下一题 {plan.p.n}
                <ArrowRight />
              </a>
            ) : (
              data.mode !== 'trace' && (
                <button className="textLink" onClick={() => debug(idx)}>
                  <ScanEye />
                  逐行调试
                </button>
              )
            )}
          </div>
          {data.passed && data.mode === 'all' && !exam && (
            <div className="nextPlan">
              {track?.pos === 2 ? (
                <div className="transfer">
                  <b>{data.help ? '这次借助提示完成' : data.firstSolo ? '新题独立通过' : '重写通过'}</b>
                  <p>{track.transfer}</p>
                  <textarea
                    aria-label="解题复盘"
                    rows="2"
                    className="prediction"
                    placeholder="用自己的话说说看…"
                    defaultValue={rec(p.n).reflection || ''}
                    onChange={(e) => {
                      rec(p.n).reflection = e.target.value
                      save()
                    }}
                  />
                  <a href={'#check/' + track.idx}>换个输入，试两题 →</a>
                </div>
              ) : null}
              {plan.reason}{' '}
              <a href={plan.href}>
                {plan.p.title} · {difficulties[plan.level]} →
              </a>
            </div>
          )}
          {cs.length > 1 && (
            <div className="cases flex wrapline">
              {cs.map((x, i) => (
                <button
                  key={i}
                  className={(i === idx ? 'chosen ' : '') + (x.status === 'ok' ? 'good' : 'bad')}
                  onClick={() => J(i)}
                >
                  {x.status === 'ok' ? <Check /> : <X />}
                  {i + 1}
                </button>
              ))}
            </div>
          )}
          <ErrorText err={c.error} />
          <dl>
            {[
              ['输入', c.input || t('无参数')],
              ['输出', c.actual],
              ['预期', c.expected],
              ['打印', c.stdout],
            ]
              .filter((x) => x[1])
              .map(([k, x]) => (
                <React.Fragment key={k}>
                  <dt>{k}</dt>
                  <dd translate="no">{x}</dd>
                </React.Fragment>
              ))}
          </dl>
          {c.status === 'wa' &&
            (c.actual === 'None' ? (
              <p>函数没有返回结果。检查 return 的位置，print 只负责显示。</p>
            ) : p.cmp === 'inplace' ? (
              <p>请在原列表上修改，并返回原列表本身。</p>
            ) : null)}
        </>
      )}
    </div>
  )
}
export default function Workspace({ p, exam, initial }) {
  const track = exam ? null : pathStep(initial, p.n)
  const [tools, openTools] = useState(track?.pos !== 2)
  const { n } = p,
    r = exam ? {} : rec(n),
    gs = guide.filter((g) => g.n === n),
    redo = initial === 'redo' || (track?.pos === 2 && !!r.best && r.code === r.best)
  const [mobileWrite, mw] = useState(false)
  const [tab, T] = useState(
    exam
      ? 'problem'
      : track?.pos === 0 || initial === 'studio' || (!initial && innerWidth <= 760)
        ? 'learn'
        : initial === 'guide' && gs.length
          ? 'guide'
          : ['learn', 'answer'].includes(initial)
            ? initial
            : 'problem',
  )
  const [step, Step] = useState(Math.max(0, Math.min(r.step || 0, Math.max(0, gs.length - 1)))),
    g = gs[step],
    guideKey = n + '-' + step
  const [rev, R] = useState(0),
    [hint, H] = useState(0),
    [help, U] = useState(['learn', 'answer'].includes(tab) || (!redo && !!r.help))
  const [result, Out] = useState(null),
    [busy, Busy] = useState(false),
    [custom, C] = useState(''),
    [customOn, A] = useState(false),
    [copied, F] = useState(''),
    [expand, B] = useState(false)
  const [split, W] = useState(47),
    wrap = useRef(),
    left = useRef(),
    out = useRef(),
    alive = useRef(true),
    epoch = useRef(0)
  const [blank, Z] = useState(redo),
    editorRef = useRef(null)
  function focus(line) {
    const editor = editorRef.current
    if (!editor || line > editor.state.doc.lines) return
    const pos = line ? editor.state.doc.line(line).from : null
    editor.dispatch({
      effects: [traceLine.of(pos), ...(line ? [EditorView.scrollIntoView(pos, { y: 'nearest' })] : [])],
    })
  }
  const displayed = () => editorRef.current?.state.doc.toString() ?? current()
  const demo = tab === 'guide',
    ek = (demo ? guideKey : 'answer') + rev
  const next = { 701: 702, 702: 501 }[n] || related(n)[0] || 115
  const current = () =>
    demo
      ? (S.lessons[guideKey] ?? g.code)
      : exam
        ? (exam.drafts[n] ?? p.starter)
        : blank
          ? p.starter
          : (r.code ?? p.starter)
  const edit = (x) => {
    if (result) Out(null)
    if (demo) S.lessons[guideKey] = x
    else if (exam) exam.drafts[n] = x
    else {
      if (blank) {
        r.restarted = true
        r.prev = r.code
        Z(false)
        if (location.hash.endsWith('/redo')) history.replaceState(null, '', '#p/' + n)
      }
      if (x.trim() !== p.starter.trim() && r.code === p.starter) r.restarted = true
      r.code = x
      r.help = help
    }
    save()
  }
  useEffect(() => {
    if (!exam) {
      S.last = n
      r.visited = Date.now()
      r.tab = track?.route || tab
      if (demo) r.guided = true
      if (['learn', 'answer'].includes(tab)) {
        r.help = true
        r.exposed = true
      }
      save()
    }
    if (innerWidth > 760 || demo || exam) warmup()
    return () => {
      alive.current = false
    }
  }, [])
  function assist() {
    U(true)
    r.help = true
    r.exposed = true
    save()
  }
  function toggleDesk(on) {
    if (on) warmup()
    mw(on)
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  }
  function change(x) {
    if (busy) return
    if (x === 'learn' || x === 'answer') assist()
    if (x === 'guide' || demo) {
      Out(null)
      epoch.current++
      A(false)
    }
    T(x)
    if (!exam) {
      if (mobileWrite) toggleDesk(false)
      if (!track) history.replaceState(null, '', '#p/' + n + '/' + x)
      r.tab = track?.route || x
      if (x === 'guide') r.guided = true
      save()
    }
    if (left.current) {
      left.current.scrollTop = 0
      if (innerWidth <= 760) wrap.current.scrollIntoView({ block: 'start' })
    }
  }
  function jump(i) {
    Step(i)
    r.step = i
    save()
    Out(null)
    epoch.current++
  }
  async function execute(mode, idx = 0, prior) {
    if (busy) return
    let code = prior?.code ?? displayed(),
      input = prior?.custom ?? (customOn && !demo && mode !== 'all' ? custom.trim() : '')
    if (demo) {
      mode = 'try'
      if (innerWidth <= 760) toggleDesk(true)
    }
    if (!demo && customOn && mode === 'sample' && !input) {
      B(true)
      Out({ error: '请在自定义输入中填写 JSON 参数数组。' })
      return
    }
    const token = ++epoch.current
    Busy(true)
    B(true)
    Out(null)
    if (exam && mode === 'all') window.__examBusy = true
    const res = await run(p, code, mode, input, idx)
    if (exam && mode === 'all') window.__examBusy = false
    if (!exam && mode === 'try' && !res.error && !res.infrastructure && code.trim())
      earn('运行示例', 'guide:' + guideKey)
    if (exam && exam !== S.exam) return
    Busy(false)
    if (token !== epoch.current) return
    const firstPass = !r.passed
    if (mode === 'all' && !res.infrastructure && !res.error?.startsWith('加载 Python')) {
      if (exam) {
        exam.scores[n] = (100 * (res.cases || []).filter((c) => c.status === 'ok').length) / p.caseCount
        exam.submitted[n] = code
        save(true)
      } else {
        note(n, !!res.passed, help, code)
      }
    }
    if (!alive.current) return
    if (displayed() !== code) {
      Out({ mode, error: '代码已更改，结果对应运行前的版本。请重新运行。' })
      return
    }
    Out({ ...res, mode, code, custom: input, help, firstSolo: firstPass && r.firstSolo })
    requestAnimationFrame(() => {
      if (out.current) {
        out.current.scrollTop = 0
        if (innerWidth <= 760) out.current.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    })
  }
  async function share() {
    const link =
      location.href.split('#')[0] + '#p/' + n + (track ? '/' + track.route : tab === 'learn' ? '/studio' : '')
    try {
      await navigator.clipboard.writeText(link)
      F('链接已复制')
      setTimeout(() => F(''), 2100)
    } catch {
      window.prompt(t('复制题目链接'), link)
    }
  }
  function reset(old = false) {
    if (
      !window.confirm(t(old ? '用上次通过的代码替换当前编辑内容？' : '恢复初始代码？当前编辑内容将被替换。'))
    )
      return
    if (demo) delete S.lessons[guideKey]
    else if (exam) delete exam.drafts[n]
    else {
      r.prev = r.code
      r.code = old ? r.best : p.starter
      r.restarted = false
      if (old) r.exposed = true
      r.help = old || help
      U(r.help)
      Z(false)
      if (!old) {
        change('problem')
        H(0)
      }
    }
    save()
    Out(null)
    R((x) => x + 1)
  }
  function retry() {
    if (!window.confirm(t('保留当前草稿并开启新一轮独立练习？'))) return
    r.prev = r.code
    r.code = p.starter
    r.help = false
    r.restarted = false
    U(false)
    Z(false)
    H(0)
    change('problem')
    R((x) => x + 1)
    Out(null)
    save()
  }
  function previous() {
    if (!window.confirm(t('恢复之前的草稿？当前草稿也会保留，可以再切换回来。'))) return
    r.restarted = false
    if (blank) {
      Z(false)
      assist()
      if (!track) history.replaceState(null, '', '#p/' + n)
    } else {
      ;[r.prev, r.code] = [r.code, r.prev]
      assist()
    }
    R((x) => x + 1)
    Out(null)
    save()
  }
  function drag(e) {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    el.onpointermove = (ev) => {
      const box = wrap.current.getBoundingClientRect()
      W(Math.max(30, Math.min(69, ((ev.clientX - box.left) * 100) / box.width)))
    }
    el.onlostpointercapture = () => (el.onpointermove = null)
  }
  const path = paths.find((t) => t.ids.includes(n))
  return (
    <main
      className={
        'workspace ' +
        (tab === 'learn' ? 'watching ' : '') +
        (mobileWrite ? 'editing' : 'reading') +
        (exam ? ' takingExam' : '')
      }
    >
      {exam ? (
        <div className="examnav flex">
          {exam.ids.map((x, i) => (
            <button
              key={i}
              disabled={busy}
              onClick={() => {
                exam.index = i
                save(true)
              }}
              className={(exam.index === i ? 'active ' : '') + (exam.scores[x] === 100 ? 'good' : '')}
            >
              {i + 1}
              {exam.submitted[x] != null && (exam.scores[x] === 100 ? <Check /> : <MinusIcon />)}
            </button>
          ))}
          <small>按提交计分</small>
        </div>
      ) : (
        <div className="bar flex between">
          <a className="textLink" href="#bank">
            <ChevronLeft />
            题库　/　{p.id.toUpperCase()}
          </a>
          <div className="flex">
            <span className="muted">{copied}</span>
            <button
              className={'ico ' + (r.star ? 'accent' : '')}
              aria-label="收藏题目"
              title="收藏题目"
              onClick={() => {
                r.star = !r.star
                save(true)
              }}
            >
              <Bookmark fill={r.star ? 'currentColor' : 'none'} />
            </button>
            <button className="ico" aria-label="复制题目链接" title="复制题目链接" onClick={share}>
              <Share2 />
            </button>
            <a className="textLink" href={track?.href || '#p/' + next}>
              {track ? (track.next ? '下一题' : '回到课程') : '相关练习'} <ChevronRight />
            </a>
          </div>
        </div>
      )}
      <div className="phoneSwitch">
        <button
          className="btn"
          aria-label={mobileWrite ? '返回阅读' : '打开编辑器'}
          onClick={() => toggleDesk(!mobileWrite)}
        >
          {mobileWrite ? (
            <>
              <BookOpen />
              返回阅读
            </>
          ) : (
            <>
              <Code2 />
              {demo ? '试一试' : '写代码'}
            </>
          )}
        </button>
      </div>
      <div className="split" ref={wrap} style={{ '--split': split + '%' }}>
        <section className="pane read">
          <div className="tabs">
            {[
              ...(gs.length && !exam && !track ? [['guide', '入门引导']] : []),
              ['problem', '题目'],
              ...(!exam && tools
                ? [
                    ['learn', '动画讲解'],
                    ['answer', '题解'],
                  ]
                : []),
            ].map(([x, k]) => (
              <button key={x} className={tab === x ? 'active' : ''} onClick={() => change(x)}>
                {k}
              </button>
            ))}
            {tab === 'learn' && (
              <button className="textLink openDesk" onClick={() => change('problem')}>
                <Code2 />
                写代码
              </button>
            )}
            {!tools && (
              <button className="textLink" onClick={() => openTools(true)}>
                需要帮助
              </button>
            )}
          </div>
          <div className="reader" ref={left}>
            {demo ? (
              <>
                <div className="over">
                  PYTHON　/　{step + 1} OF {gs.length}
                </div>
                <h2>{g.title}</h2>
                {n === 115 && step <= 2 && (
                  <a className="textLink" href="#p/115/list">
                    <Play />
                    用数字卡认识列表
                  </a>
                )}
                <p>{g.intro}</p>
                <pre className="guideCode"><PythonCode code={current()} /></pre>
                <div className="note">
                  <b>动手试试</b>
                  <p>{g.task}</p>
                  <button className="btn primary" disabled={busy} onClick={() => execute('try')}>
                    <Play />
                    运行当前代码
                  </button>
                </div>
                <details>
                  <summary>
                    原例输出与解释 <ChevronDown />
                  </summary>
                  <pre>{g.output}</pre>
                  <p>{g.explain}</p>
                </details>
                <div className="flex between line">
                  <button
                    className="ico"
                    aria-label="上一步"
                    onClick={() => jump(step - 1)}
                    disabled={busy || !step}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    className="textLink"
                    disabled={busy}
                    onClick={() => (step < gs.length - 1 ? jump(step + 1) : change('problem'))}
                  >
                    {step < gs.length - 1 ? '下一步 · ' + gs[step + 1].title : '开始独立解题'}
                    <ArrowRight />
                  </button>
                </div>
                <hr />
                <small>现在试试　{p.id.toUpperCase()}</small>
                <h3>{p.title}</h3>
                <button className="textLink" onClick={() => change('problem')}>
                  切到题目，写自己的函数 <ArrowRight />
                </button>
                {n === 115 && (
                  <a href="#p/115/path0" className="textLink" style={{ marginTop: 16 }}>
                    从例题开始练三道题 <ArrowRight />
                  </a>
                )}
              </>
            ) : (
              <>
                <div className="over">
                  {track && <>{paths[track.idx].title}　/　</>}
                  {track
                    ? ['1 / 3　看例题', '2 / 3　试着写', '3 / 3　独立做'][track.pos]
                    : n > 700
                      ? '补充练习 ' + n
                      : p.id.toUpperCase()}
                  　/　{difficulties[p.difficulty]}
                  {!exam && !track && p.curated ? '　/　精选 50' : ''}
                </div>
                <h2>{p.title}</h2>
                {tab === 'problem' ? (
                  <>
                    {track?.pos === 1 && (
                      <details
                        className="bridge"
                        onToggle={(e) => {
                          if (e.currentTarget.open) assist()
                        }}
                      >
                        <summary>
                          想听一个提示？
                          <ChevronDown />
                        </summary>
                        <p>{track.bridge}</p>
                      </details>
                    )}
                    <Geometry n={n} i={-1} />
                    <MD text={p.desc} />
                    <div className="contract">
                      <Code2 />
                      <div>
                        完成 <code>solve({p.params.join(', ')})</code>，用 <code>return</code>{' '}
                        返回结果，无需读取输入。
                      </div>
                    </div>
                    {!exam && (
                      <details className="analysisNote">
                        <summary>
                          记下思路
                          <ChevronDown />
                        </summary>
                        <p>自己举个最小的例子。你会先算什么？换一个容易出错的输入，结果应该是多少？</p>
                        <textarea
                          aria-label="我的思路"
                          className="prediction"
                          rows={3}
                          placeholder="例如，输入……时，应该得到……"
                          defaultValue={r.thought || ''}
                          onChange={(e) => {
                            r.thought = e.target.value
                            save()
                          }}
                        />
                      </details>
                    )}
                    {!exam && tools && (
                      <>
                        <div className="hints">
                          {p.hints.slice(0, hint).map((h, i) => (
                            <div key={i}>
                              <b>提示 {i + 1}</b>
                              <MD text={h} />
                            </div>
                          ))}
                          {hint < p.hints.length && (
                            <button
                              className="textLink"
                              onClick={() => {
                                H(hint + 1)
                                assist()
                              }}
                            >
                              <Lightbulb />
                              获取提示 {hint + 1} / {p.hints.length}
                            </button>
                          )}
                        </div>
                        <div className="topics">{p.topics.join('　·　')}</div>
                      </>
                    )}
                  </>
                ) : tab === 'learn' ? (
                  <Player
                    p={p}
                    track={track}
                    practice={() => {
                      change('problem')
                      if (innerWidth <= 760) toggleDesk(true)
                    }}
                  />
                ) : (
                  <>
                    <h3>{p.method}</h3>
                    <p>{L[n]().idea}</p>
                    <Source p={p} />
                    <p>{L[n]().cost}</p>
                    <div className="note">
                      <b>容易出错的地方</b>
                      <p>{L[n]().trap}</p>
                    </div>
                    {path && (
                      <>
                        <h3>{path.title}</h3>
                        <p>{path.why}</p>
                      </>
                    )}
                    <a className="textLink" href={track?.next ? track.href : '#p/' + next}>
                      再练一道 · {P[track?.next || next].title}
                      <ArrowRight />
                    </a>
                  </>
                )}
              </>
            )}
          </div>
        </section>
        <div className="resizer" onPointerDown={drag} />
        <section className="pane write">
          <div className="toolbar flex between">
            <span className="flex">
              <Code2 />
              {demo ? 'Python · 随手试' : 'Python 3'}
            </span>
            <div className="flex">
              {!exam && !demo && (
                <>
                  {((blank && r.code) || r.prev) && (
                    <button className="textLink" disabled={busy} onClick={previous}>
                      上份草稿
                    </button>
                  )}
                  {(help || r.passed) && !blank && (
                    <button className="textLink" disabled={busy} onClick={retry}>
                      独立重练
                    </button>
                  )}
                </>
              )}
              {r.best && !demo && (
                <button
                  className="ico"
                  aria-label="恢复上次通过的代码"
                  title="恢复上次通过的代码"
                  disabled={busy}
                  onClick={() => reset(true)}
                >
                  <History />
                </button>
              )}
              <button
                className="ico"
                aria-label="还原代码"
                title="还原代码"
                disabled={busy}
                onClick={() => reset()}
              >
                <RotateCcw />
              </button>
            </div>
          </div>
          <Editor
            editorRef={editorRef}
            key={ek}
            initial={current()}
            onChange={edit}
            action={() => execute('sample')}
          />
          <div className="action flex between">
            <span className="muted">
              {demo
                ? '与答题草稿分开保存'
                : exam
                  ? exam.submitted[n] != null
                    ? '已交 ' + (exam.scores[n] || 0).toFixed(0) + ' 分'
                    : '未提交'
                  : help
                    ? '辅助练习'
                    : '独立练习'}
            </span>
            <div className="flex gap">
              <button
                className="btn"
                disabled={busy}
                title="⌘ / Ctrl + Enter"
                onClick={() => execute('sample')}
              >
                <Play />
                {demo ? '运行代码' : customOn ? '运行输入' : '运行样例'}
              </button>
              {!demo && (
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() => {
                    A(false)
                    execute('all')
                  }}
                >
                  提交 <ArrowRight />
                </button>
              )}
            </div>
          </div>
          <div className="outputhead flex between">
            <button className="textLink" onClick={() => B(!expand)}>
              <SquareTerminal />
              {demo ? '输出' : '测试结果'}
              {expand ? <ChevronDown /> : <ChevronUp />}
            </button>
            {!demo && (
              <button
                className={'textLink ' + (customOn ? 'accent' : '')}
                onClick={() => {
                  A(!customOn)
                  B(true)
                  if (!customOn && !custom) C(JSON.stringify(JSON.parse(p.caseJSON)[0].args))
                }}
              >
                {customOn ? '关闭输入' : '自定义输入'}
              </button>
            )}
          </div>
          {expand && (
            <div className="output" ref={out} aria-live="polite">
              {customOn && !demo && (
                <label>
                  按参数顺序填写 JSON 数组 <small>· 运行输入时与参考解比较</small>
                  <textarea
                    aria-label="自定义输入"
                    rows="2"
                    value={custom}
                    onChange={(e) => {
                      C(e.target.value)
                      Out(null)
                    }}
                    placeholder={JSON.stringify(JSON.parse(p.caseJSON)[0].args)}
                  />
                </label>
              )}
              {busy ? (
                <div className="flex gap">
                  <LoaderCircle className="spin" />
                  正在运行 Python，首次启动需要几秒…
                </div>
              ) : result ? (
                <Result
                  data={result}
                  track={track}
                  focus={focus}
                  change={change}
                  exam={exam}
                  p={p}
                  debug={(i) => execute('trace', i, result)}
                />
              ) : (
                <p className="muted">
                  {demo
                    ? '点击运行，看看代码输出了什么。'
                    : '运行样例查看结果，提交将检测全部 ' + p.caseCount + ' 个用例。'}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
function MinusIcon() {
  return <span>·</span>
}
