/** @jsxImportSource ./localized */
import { chartLabel } from './i18n'
import React from 'react'

export const stackIds = [218, 236, 237, 238, 405, 505]

const ink = 'var(--ink)',
  blue = 'var(--spot)',
  white = 'var(--onspot)',
  dim = 'var(--dim)'
const rule = 'var(--mutedLine)',
  bad = 'var(--bad)'
const cells = (f, k) => f?.rows.find((r) => r.label === k)?.cells?.filter((c) => c !== '∅') ?? []
const move = (x, y) => ({ transform: `translate(${x}px,${y}px)` })
const centre = (n, gap) => (j) => 208 + (j - (n - 1) / 2) * gap
const css = `
  @media(prefers-reduced-motion:no-preference) {
    .stackPlot .drift {transition:transform .46s cubic-bezier(.24,.74,.17,1), opacity .25s}
    .stackPlot .focus {transition:transform .32s cubic-bezier(.24,.74,.17,1), width .32s, fill .18s}
    .stackPlot .build {stroke-dasharray:1; animation:stackStroke .42s ease-out backwards}
    .stackPlot .land {animation:stackLand .36s cubic-bezier(.17,.68,.27,1) backwards}
    .stackPlot .push {animation:stackPush .51s cubic-bezier(.17,.68,.27,1) backwards}
    .stackPlot .pop {animation:stackPop .40s ease-out both}
  }
  @keyframes stackLand {from{translate:0 9px;opacity:0}}
  @keyframes stackPush {from{transform:translate(var(--dx),var(--dy));opacity:.4}}
  @keyframes stackPop {to{translate:0 -37px;opacity:0}}
  @media(prefers-reduced-motion:reduce){.stackPlot .pop{display:none}}
`

function T({
  x = 0,
  y = 0,
  children,
  color = ink,
  size = 27,
  weight = 550,
  mono = false,
  anchor = 'middle',
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontWeight={weight}
      fill={color}
      fontFamily={mono ? 'var(--code)' : undefined}
      fontSize={size}
    >
      {children}
    </text>
  )
}
function Label({ x, y, children, color = dim }) {
  return (
    <T x={x} y={y} color={color} weight={510} size={17}>
      {children}
    </T>
  )
}
function Mark({ x, y, w = 48, h = 52, color = blue }) {
  return (
    <rect
      className="focus"
      style={move(x - w / 2, y - h / 2)}
      width={w}
      height={h}
      fill={color}
      rx={Math.min(10, h * 0.18)}
    />
  )
}
function Answer({ text, y = 199, size = 26, color = ink }) {
  return (
    <g key={text} className="land">
      <T x={208} y={y} size={size} color={color} weight={605}>
        {text}
      </T>
    </g>
  )
}
function Route({ source, at, y = 37, gap = 54, error = false, also }) {
  const x = centre(source.length, gap)
  return (
    <>
      {at != null && <Mark x={x(at)} y={y} color={error ? bad : blue} w={gap - 6} h={47} />}
      {source.map((s, j) => (
        <T
          key={j}
          x={x(j)}
          y={y + 9}
          mono
          size={28}
          color={j === at ? white : j === also ? blue : at != null && j < at ? dim : ink}
        >
          {s}
        </T>
      ))}
    </>
  )
}

// Keep the right-hand end of the stack open. A new token travels from the
// input to its real slot, and popping never reorders the other slots.
function Tray({ values, active, from, exit, fail = false, y = 156, closed = false }) {
  const x = (j) => 117 + j * 71
  return (
    <>
      <path d={`M78 ${y - 34}v68h255`} stroke={rule} strokeWidth={1.8} />
      <Label x={40} y={y + 6}>
        栈
      </Label>
      {!values.length && (
        <Label x={207} y={y + 6}>
          空
        </Label>
      )}
      {values.map((s, j) => {
        const top = j === values.length - 1
        const incoming = from && top
        return (
          <g key={j + '-' + s} transform={`translate(${x(j)} ${y})`}>
            <g
              key={incoming ? 'move' : 'still'}
              className={incoming ? 'push' : ''}
              style={incoming ? { '--dx': from[0] - x(j) + 'px', '--dy': from[1] - y + 'px' } : undefined}
            >
              {top && active && <Mark color={fail ? bad : blue} x={0} y={0} w={62} h={53} />}
              <T y={10} size={30} mono color={top && active ? white : ink}>
                {s}
              </T>
            </g>
          </g>
        )
      })}
      {exit && (
        <g className="pop">
          <T x={x(values.length)} y={y + 10} color={dim} mono size={30}>
            {exit}
          </T>
        </g>
      )}
      {values.length > 0 && !closed && (
        <g className="drift" style={move(x(values.length - 1), y + 58)}>
          <Label x={0} y={0} color={fail ? bad : blue}>
            栈顶
          </Label>
        </g>
      )}
    </>
  )
}

function Match({ i, frame, frames }) {
  const source = frame.rows[0].cells,
    stack = cells(frame, '栈').concat(cells(frame, '剩余栈'))
  const previous = cells(frames[i - 1], '栈'),
    last = i === frames.length - 1
  const at = last && stack.length ? frames[i - 1].rows[0].hot[0] : frame.rows[0].hot[0]
  const pair = { '(': ')', '[': ']', '{': '}' }
  const opening = pair[source[at]] != null,
    popped = previous.length > stack.length
  const pairs = [],
    waiting = []
  let mismatch = false
  const limit = at ?? (last ? source.length - 1 : -1)
  for (let k = 0; k <= limit; k++) {
    if (pair[source[k]]) waiting.push(k)
    else if (pair[source[waiting.at(-1)]] === source[k]) pairs.push([waiting.pop(), k])
    else {
      mismatch = true
      break
    }
  }
  const x = centre(source.length, 58)
  return (
    <>
      {pairs.map(([l, r]) => (
        <path
          key={l}
          pathLength="1"
          className="build"
          d={`M${x(l)} 54 Q${(x(l) + x(r)) / 2} ${54 - (r - l) * 18} ${x(r)} 54`}
          stroke={r === at ? blue : rule}
          strokeWidth={r === at ? 3 : 2}
        />
      ))}
      <Route
        source={source}
        at={at}
        y={79}
        gap={58}
        error={mismatch}
        also={!last && !opening && !mismatch ? pairs.at(-1)?.[0] : null}
      />
      <Tray
        values={stack}
        active
        from={opening ? [x(at), 79] : null}
        exit={popped ? previous.at(-1) : null}
        fail={mismatch}
        closed={mismatch}
      />
      {mismatch && (
        <Answer
          y={217}
          text={'栈顶是 ' + stack.at(-1) + '　需要 ' + Object.keys(pair).find((c) => pair[c] === source[at])}
          size={20}
          color={bad}
        />
      )}
    </>
  )
}

function Postfix({ frame, frames, i }) {
  const source = frames[0].rows[0].cells,
    at = frame.rows[0].hot[0]
  const stack = frame.rows.at(-1).cells,
    op = cells(frame, '左右顺序')
  const x = centre(source.length, 64)
  return (
    <>
      <Route source={source} gap={64} at={at} y={34} />
      {op.length ? (
        <g key={i}>
          <T x={161} y={137} size={29}>
            {{ '/': '÷', '*': '×', '-': '−' }[op[1]] ?? op[1]}
          </T>
          <T x={278} y={137} size={29}>
            =
          </T>
          {[0, 2].map((idx, j) => (
            <g
              key={idx}
              className="push"
              style={{
                '--dx': 117 + j * 71 - (102 + j * 118) + 'px',
                '--dy': '29px',
                animationDelay: j ? '0s' : '.18s',
              }}
            >
              <Label x={102 + j * 118} y={96}>
                {j ? '先出' : '后出'}
              </Label>
              <T x={102 + j * 118} y={139} size={35}>
                {op[idx]}
              </T>
            </g>
          ))}
          <g className="land" style={{ animationDelay: '.53s' }}>
            <Mark x={344} y={126} w={87} h={56} />
            <T x={344} y={137} size={31} color={white}>
              {stack.at(-1)}
            </T>
            <Label x={344} y={181} color={blue}>
              入栈
            </Label>
          </g>
        </g>
      ) : (
        <Tray values={stack} active from={at != null ? [x(at), 34] : null} y={144} />
      )}
    </>
  )
}

function Decode({ frame, frames, i }) {
  const at = frame.rows[0].hot[0],
    source = frames[0].rows[0].cells
  const stack = cells(frame, '栈底→顶'),
    now = cells(frame, '当前串').concat(cells(frame, '结果')).join('')
  const ch = source[at]
  const decode = (s) => {
    const [prefix, mult] = s.split(' ×')
    return [prefix === '∅' ? '' : prefix, Number(mult)]
  }
  const saved = stack.reduceRight((inside, s) => {
    const [prefix, k] = decode(s)
    return (prefix ? prefix + ' + ' : '') + k + ' × ' + (inside ? '(' + inside + ')' : '□')
  }, '')
  const closing = ch === ']'
  let prefix = '',
    copies = []
  if (closing) {
    const prev = frames[i - 1],
      [lead, k] = decode(cells(prev, '栈底→顶').at(-1))
    prefix = lead
    copies = Array(k).fill(cells(prev, '当前串').join(''))
  }
  const pending = /\d/.test(ch)
    ? source
        .slice(0, at + 1)
        .join('')
        .match(/\d+$/)[0]
    : null
  const width = 22
  const start = 208 - (now.length * width) / 2
  return (
    <>
      <Route source={source} at={at} y={34} gap={45} />
      <g className="land" key={stack.join(':')}>
        <Label x={45} y={97}>
          已存
        </Label>
        <T x={238} y={98} size={23}>
          {saved || '空'}
        </T>
      </g>
      {closing ? (
        <Answer y={147} text={[prefix, ...copies].filter(Boolean).join(' + ')} size={23} />
      ) : (
        <Label x={208} y={145}>
          {pending ? '下一段重复 ' + pending + ' 次' : at == null ? '解码结果' : '□ 代表当前串'}
        </Label>
      )}
      {!now ? (
        <T x={208} y={199} size={35} color={dim} mono>
          ""
        </T>
      ) : closing ? (
        <g key={i}>
          {prefix && (
            <T x={start} y={202} size={36} anchor="start" mono>
              {prefix}
            </T>
          )}
          {copies.map((word, k) => (
            <g
              key={k}
              className="push"
              style={{ '--dx': k * 6 + 'px', '--dy': '-24px', animationDelay: k * 0.135 + 's' }}
            >
              <T
                x={start + (prefix.length + k * word.length) * width}
                y={202}
                size={36}
                mono
                color={blue}
                anchor="start"
              >
                {word}
              </T>
              <path
                d={`M${start + (prefix.length + k * word.length) * width + 2} 211h${word.length * width - 5}`}
                stroke={blue}
                strokeWidth="2.5"
              />
            </g>
          ))}
        </g>
      ) : (
        <Answer y={201} text={now} size={36} color={blue} />
      )}
    </>
  )
}

function Reverse({ frame, frames }) {
  const original = frames[0].rows[0].cells,
    waiting = cells(frame, '待追加')
  const result = cells(frame, '返回值').concat(cells(frame, '反转后'))
  const len = original.length,
    spot = (j) => 112 + j * 60,
    last = cells(frame, '反转后').length > 0
  return (
    <>
      {['原串', '暂存', '返回'].map((s, k) => (
        <Label key={s} x={44} y={47 + k * 72}>
          {s}
        </Label>
      ))}
      {original.map((s, k) => {
        const slot = len - k - 1,
          down = slot < result.length,
          hold = k < waiting.length
        const active = down ? slot === result.length - 1 : hold && k === waiting.length - 1 && !result.length
        return (
          <g key={k}>
            <T x={spot(k)} y={51} size={33} mono color={last || (!hold && !down) ? ink : rule}>
              {s}
            </T>
            <g
              className="drift"
              style={{
                ...move(spot(down ? slot : k), down ? 185 : hold ? 113 : 41),
                opacity: hold || down ? 1 : 0,
              }}
            >
              <rect x="-25" y="-27" width="50" height="54" rx="10" fill={blue} opacity={active ? 1 : 0} />
              <T y={10} size={33} mono color={active ? white : ink}>
                {s}
              </T>
            </g>
          </g>
        )
      })}
      {!waiting.length && (
        <Label x={112} y={119}>
          空
        </Label>
      )}
      {!result.length && (
        <Label x={112} y={191}>
          空
        </Label>
      )}
    </>
  )
}

// The top line is the unfinished expression. A nested call opens to the
// right. On return, the solved suffix contracts into one number.
function Sum({ p, i, frame, frames }) {
  const factorial = p.n === 236,
    n = frames[0].rows[0].cells[0]
  const terms = Array.from({ length: n }, (_, j) => n - j)
  const fact = (k) => (k < 2 ? 1 : k * fact(k - 1))
  const returning = cells(frame, '相加'),
    result = cells(frame, '总和')[0]
  const value = cells(frame, '部分和')[0] ?? cells(frame, '返回值')[0] ?? returning.at(-1)
  const work = cells(frame, '阶乘栈'),
    solved = cells(frame, '阶乘值')[0]
  const pending = cells(frame, factorial ? '待加项' : '等待相加')
  const stop = cells(frame, '求和栈').length
  const active = factorial ? stop - 1 : pending.length - 1
  const done = result != null || value != null
  const slots =
    result != null
      ? terms.map((k) => (factorial ? fact(k) : k))
      : done
        ? [...pending, value]
        : terms.map((k, j) => (factorial ? (j < stop - Number(work.length > 0) ? fact(k) : k + '!') : k))
  const focus = done ? slots.length - 1 : active
  const step = Math.min(94, 334 / (n - 1)),
    x = centre(slots.length, step)
  const explanation = () => {
    if (result != null) return '= ' + result
    if (work.length) {
      if (solved != null) {
        const k = work[frame.rows.find((r) => r.label === '阶乘栈').hot[0]]
        return k + '! = ' + k + ' × ' + fact(k - 1) + ' = ' + solved
      }
      return work[0] + '! = ' + work.join(' × ')
    }
    if (done) {
      if (value === 1) return (factorial ? '1!' : '最后一项') + ' = 1'
      if (returning.length) return returning.join(' ')
      const prior = frames[i - 1]
      return cells(prior, '待加项').at(-1) + ' + ' + cells(prior, '部分和')[0] + ' = ' + value
    }
    if (factorial) return terms[active] + '! = ' + pending.at(-1)
    return '先算 1 到 ' + cells(frame, '下一层')[0] + ' 的和'
  }
  return (
    <>
      <Label x={208} y={28}>
        {result != null
          ? '全部加完'
          : work.length
            ? '先求这一项'
            : done
              ? '从右往左返回'
              : factorial
                ? '留下算好的阶乘'
                : '这一项等着相加'}
      </Label>
      {result == null && <Mark x={x(focus)} y={85} w={60} h={59} />}
      {slots.map((item, j) => (
        <g key={j} className="drift" style={move(x(j), 0)}>
          {j > 0 && (
            <T x={-step / 2} y={93} color={dim} size={24}>
              +
            </T>
          )}
          <g key={item} className="land">
            <T y={96} size={31} color={result != null ? ink : j === focus ? white : j > focus ? dim : ink}>
              {item}
            </T>
          </g>
        </g>
      ))}
      {!factorial && !done && (
        <path
          key={focus}
          pathLength="1"
          className="build"
          d={`M${x(focus + 1) - 27} 122v9H${x(n - 1) + 27}v-9`}
          stroke={blue}
          strokeWidth="2.5"
        />
      )}
      <Answer
        y={189}
        text={explanation()}
        size={result != null ? 41 : 29}
        color={result != null ? blue : ink}
      />
    </>
  )
}

const scenes = { 218: Match, 236: Sum, 237: Sum, 238: Reverse, 405: Decode, 505: Postfix }
export default function Stack(props) {
  const Figure = scenes[props.p.n]
  if (!Figure) return null
  const { frame } = props
  return (
    <svg
      className="stackPlot"
      viewBox="0 0 416 236"
      role="img"
      aria-label={chartLabel(frame)}
      style={{
        fontFamily: 'Inter, "PingFang SC", system-ui, sans-serif',
        fontVariantNumeric: 'tabular-nums',
      }}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <style>{css}</style>
      <Figure {...props} />
    </svg>
  )
}
