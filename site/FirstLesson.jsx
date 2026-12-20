/** @jsxImportSource ./localized */
import { t } from './i18n'
import React, { useState, useEffect, useRef } from 'react'
import { ArrowRight, ChevronLeft, Play, RotateCcw, Check, LoaderCircle } from 'lucide-react'
import { S, P, rec, save, earn, guide, go } from './model'
import { run, warmup } from './engine'
import './first.css'

const lesson = guide.find((g) => g.n === 115)
const numbers = [5, 12, 8, 10, 12]
const grid = [
  [5, 12, 8, 10],
  [3, 7, 19, 6],
  [2, 9, 21, 4],
]
const names = ['第一行 Python', '位置', '下标', '长度', '行和列', '找坐标', '条件求和']
const questions = [
  '让电脑说一句话。',
  '从左数，点第三个数。',
  '点一下 a[1]。',
  '又来了一个 12。现在有几项？',
  '把第二列的数都点亮。',
  '第二行、第三列，是哪个数？',
  '只把大于 10 的数加起来。',
]
const tips = [
  '下面这行代码已经可以运行了。点一下播放，看看引号里的话去了哪里。',
  '把几个数按顺序放在一起，就是一个列表。我们给它取个名字，叫 a。',
  'Python 给第一个位置编的号是 0。方括号里的数字就是位置的编号，叫作下标。',
  '把 12 放到队尾。猜一猜，两个一样的数算一项还是两项？',
  '把几个列表上下排好，就有了一张表。横着读是一行，竖着读是一列。先从最上面一行找第二个数。',
  '换个位置试试。先从上往下找行，再从左往右找列。',
  '回到刚才的列表。点出所有应该加进去的数，看看总和怎么变。',
]
function Hello({ next }) {
  const initial = S.lessons['115-0'] ?? lesson.code
  const [code, write] = useState(initial),
    [result, set] = useState(null),
    [busy, loading] = useState(false)
  useEffect(() => {
    warmup()
  }, [])
  function edit(text) {
    write(text)
    set(null)
    S.lessons['115-0'] = text
    save()
  }
  async function play() {
    if (busy || !code.trim()) return
    loading(true)
    const res = await run(P[115], code, 'try')
    loading(false)
    set(res)
    if (!res.error && !res.infrastructure) earn('运行示例', 'guide:115-0')
  }
  const ok = result && !result.error && result.stdout?.trim()
  return (
    <>
      <div className="helloBox" aria-busy={busy}>
        <div className="flex between helloTools">
          <small>Python</small>
          <button
            className="ico"
            disabled={busy}
            onClick={() => edit(lesson.code)}
            aria-label="恢复第一行代码"
            title="恢复第一行代码"
          >
            <RotateCcw />
          </button>
        </div>
        <textarea
          aria-label="第一行代码"
          rows={Math.min(6, code.split('\n').length)}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          value={code}
          disabled={busy}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault()
              play()
            }
          }}
        />
        <div className="flex helloRun">
          <button
            className={'btn ' + (ok ? '' : 'primary')}
            onClick={play}
            disabled={busy || !code.trim()}
            aria-label="运行当前代码"
          >
            {busy ? <LoaderCircle className="spin" /> : <Play fill="currentColor" />}
            {busy ? '正在运行…' : ok ? '再运行一次' : '运行当前代码'}
          </button>
        </div>
        {result && (
          <div className={'helloResult output' + (result.error ? ' hasError' : '')} aria-live="polite">
            <small>{result.error ? '运行时遇到问题' : '输出'}</small>
            <pre>{result.error || result.stdout || '这段代码没有打印内容。'}</pre>
          </div>
        )}
      </div>
      <div className="helloAfter">
        {ok ? (
          <p>
            这就是 <code>print</code> 的作用。引号告诉 Python
            哪部分是文字，所以输出里没有引号。把引号里的话换成你的名字，再运行一次。
          </p>
        ) : result?.error ? (
          <p>检查一下括号和英文引号是不是成对的。也可以点右上角的箭头恢复原样。</p>
        ) : null}
        <button className={'textLink ' + (ok ? 'accent' : '')} onClick={next}>
          {ok ? '接下来，认识列表' : '直接看列表'}
          <ArrowRight />
        </button>
      </div>
    </>
  )
}
function Activity({ step, back, next }) {
  const [selected, set] = useState([]),
    [wrong, W] = useState(null)
  const table = step === 4 || step === 5
  const items = table ? grid.flat() : numbers.slice(0, step < 3 ? 4 : 5)
  const goals = [[], [2], [1], [5], [1, 5, 9], [6], [1, 4]][step]
  const done = goals.every((n) => selected.includes(n))
  const choices = step === 3 ? [3, 4, 5, 6] : null
  function select(j) {
    if (done || selected.includes(j)) return
    if (!goals.includes(j)) {
      W(j)
      return
    }
    W(null)
    set([...selected, j])
  }
  const mistakes = [
    '',
    '这是第 ' + (wrong + 1) + ' 个。从左边的 5 开始数，5 是第一个。',
    wrong === 0
      ? '第一个数 5 的下标是 0。再往右走一格，才到下标 1。'
      : '你点的是 a[' + wrong + ']。从下标 0 出发，往右走一步。',
    wrong === 4
      ? '两个 12 在不同的位置，都要算。再数一次。'
      : '数一数有几个格子。最后一格的编号从 0 开始，长度要再加 1。',
    '你点的是第 ' + ((wrong % 4) + 1) + ' 列。看最上面的 12，和它上下对齐的格子才在同一列。',
    '你点的是第 ' +
      (Math.floor(wrong / 4) + 1) +
      ' 行、第 ' +
      ((wrong % 4) + 1) +
      ' 列。先找到 3 开头的那一行，再往右数到第三格。',
    items[wrong] === 10
      ? '10 等于 10。题目要求大于 10，所以刚好 10 也得跳过。'
      : String(items[wrong]) + ' 比 10 小，先跳过它。',
  ]
  const answers = [
    '',
    '是 8。看格子下面的编号，第一个是 0，第三个就是 2。箭头表示从 a[2] 读出了 8。',
    '对，a[1] 就是第二个数 12。下标告诉你去哪一格，格子里装的才是值。',
    '五项。两个 12 各占一格。最后一格的下标是 4，列表的长度是 5。',
    '12、7、9 在同一列。每行都取下标 1 的数，就能得到这三个数。',
    '是 19。看表格边上的新编号。第 2 行的下标是 1，第 3 列的下标是 2。用 table[1] 取出这一行，再用 [2] 读出 19。',
    '两个 12 都要加，10 刚好等于 10，不算。你刚刚做的就是第一道题要让 Python 做的事。',
  ]
  const indexVisible = step !== 1 || done
  const pythonIndices = step === 5 && done
  return (
    <>
      <div className={'boardPaper ' + (table ? 'tablePaper' : '')}>
        {step === 5 && (
          <div className="indexKey" aria-live="polite">
            {pythonIndices ? 'Python 下标 · 从 0 开始' : '第几行、第几列 · 从 1 开始'}
          </div>
        )}
        <div
          className={'lessonGrid ' + (table ? 'gridOfNumbers' : 'lineOfNumbers')}
          style={{ '--cols': table ? 4 : items.length }}
        >
          {items.map((n, j) => {
            const chosen = selected.includes(j),
              bad = wrong === j && !choices
            const row = Math.floor(j / 4),
              col = j % 4
            return (
              <button
                key={j}
                className={[
                  'numTile',
                  chosen ? 'picked' : bad ? 'retryTile' : '',
                  chosen && table && selected.includes(j - 4) ? 'joinedAbove' : '',
                  chosen && table && selected.includes(j + 4) ? 'joinedBelow' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ '--j': j }}
                aria-label={
                  table
                    ? '第 ' + (row + 1) + ' 行第 ' + (col + 1) + ' 列，' + n
                    : '第 ' + (j + 1) + ' 项，' + n
                }
                aria-pressed={chosen}
                disabled={!!choices}
                onClick={() => select(j)}
              >
                <span className="tileValue">{n}</span>
                {!table && indexVisible && <span className="miniIndex">{j}</span>}
                {table && col === 0 && (
                  <span
                    className={'rowLabel' + (pythonIndices && row === 1 ? ' selectedAxis' : '')}
                    key={'row' + pythonIndices}
                  >
                    {pythonIndices ? row : row + 1}
                  </span>
                )}
                {table && row === 0 && (
                  <span
                    className={
                      'colLabel' +
                      ((step === 4 && col === 1 && selected.length) || (pythonIndices && col === 2)
                        ? ' selectedAxis'
                        : '')
                    }
                    key={'col' + pythonIndices}
                  >
                    {pythonIndices ? col : col + 1}
                  </span>
                )}
              </button>
            )
          })}
          {table && step === 4 && <i className={'columnStroke ' + (done ? 'complete' : '')} />}
          {table && step === 5 && done && (
            <>
              <i className="columnStroke third complete" />
              <i className="rowStroke" />
            </>
          )}
        </div>
        <div className="expression" aria-live="polite" aria-atomic="true">
          <span key={selected.length}>
            {step === 1 && (done ? 'a[2] → 8' : 'a = [5, 12, 8, 10]')}
            {step === 2 && (done ? 'a[1] → 12' : 'a[1] → ?')}
            {step === 3 && (done ? 'len(a) → 5' : 'len(a) → ?')}
            {step === 4 && (done ? '[12, 7, 9]' : '第二列　' + selected.length + ' / 3')}
            {step === 5 && (done ? 'table[1][2] → 19' : '第 2 行，第 3 列')}
            {step === 6 &&
              (selected.length
                ? (done ? '' : '0 + ') +
                  selected.map((j) => items[j]).join(' + ') +
                  ' = ' +
                  selected.reduce((sum, j) => sum + items[j], 0)
                : '总和 = 0')}
          </span>
        </div>
        {choices && (
          <div className="lengthChoices">
            {choices.map((n) => (
              <button
                className={n === wrong ? 'retryTile' : selected.includes(n) ? 'picked' : ''}
                key={n}
                onClick={() => select(n)}
              >
                {n} 项
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={'lessonHint ' + (done ? 'learned' : wrong != null ? 'tryAgain' : '')} role="status">
        {done && <Check />}
        <span key={wrong + '-' + selected.length}>
          {done
            ? answers[step]
            : wrong != null
              ? mistakes[step]
              : step === 6 && selected.length
                ? '还有一个数也符合条件。'
                : step === 3
                  ? 'len(a) 会数一数列表 a 里有几项。'
                  : step === 4 && selected.length
                    ? '沿着同一列，把剩下的数也选上。'
                    : ''}
        </span>
      </div>
      <div className="flex between firstActions">
        <button className="textLink" onClick={back}>
          <ChevronLeft />
          上一步
        </button>
        <button className={done ? 'btn primary' : 'textLink'} onClick={next}>
          {!done ? '跳过这一步' : step === 6 ? '继续学 Python' : '下一步'}
          <ArrowRight />
        </button>
      </div>
    </>
  )
}
export default function FirstLesson({ list = false }) {
  const r = rec(115)
  const [step, move] = useState(list ? 1 : r.opening || 0)
  const heading = useRef()
  useEffect(() => {
    r.guided = true
    r.visited = Date.now()
    S.last = 115
    r.tab = 'start'
    r.opening = step
    save()
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])
  function finish() {
    r.tab = 'guide'
    delete r.opening
    if (!r.step && S.rewards['guide:115-0']) r.step = 1
    save()
    go('p/115/guide')
  }
  function next() {
    if (step < 6) move(step + 1)
    else finish()
  }
  return (
    <main className="firstLesson">
      <div className="flex between lessonBar">
        <span>
          Python 入门　/　<strong>{names[step]}</strong>
        </span>
        <button className="textLink" onClick={finish}>
          {step ? '跳过小游戏' : '跳过引导'}
          <ArrowRight />
        </button>
      </div>
      <div className="primerTicks" aria-label={'第 ' + (step + 1) + ' 步，共 7 步'}>
        {names.map((s, i) => (
          <i key={s} className={i <= step ? 'past' : ''} />
        ))}
      </div>
      <section key={step}>
        <h1 ref={heading} tabIndex={-1}>
          {t(questions[step])
            .split(/(?<=[，。])/)
            .map((part) => (
              <span key={part} style={{ display: 'inline-block' }}>
                {part}
              </span>
            ))}
        </h1>
        <p>{tips[step]}</p>
        {step === 0 ? (
          <Hello next={next} />
        ) : (
          <Activity step={step} back={() => move(step - 1)} next={next} />
        )}
      </section>
    </main>
  )
}
