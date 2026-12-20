/** @jsxImportSource ./localized */
import { describe, sentences } from './i18n'
import React, { useId } from 'react'

export const windowIds = [121, 305, 407, 103, 239]

const ink = 'var(--ink)',
  paper = 'var(--paper)',
  blue = 'var(--spot)'
const low = 'color-mix(in srgb, var(--dim) 80%, var(--ink))'
const sans = 'Inter, "PingFang SC", system-ui, sans-serif'
const move = (x, y = 0) => `translate(${x}px,${y}px)`
const sign = (n) => String(n).replaceAll('-', '−')
const term = (n) => (n < 0 ? ' − ' : ' + ') + Math.abs(n)
const seq = (n) => Array.from({ length: n }, (_, i) => i)

// Keep each value and pointer mounted. Changing their *targets* lets the browser
// interpolate from the actual current position, including after a mid-flight seek.
const css = `
  .buxu-interval .motion {
    transition: transform .55s cubic-bezier(.22,.72,.23,1), opacity .25s ease,
      fill .32s ease, width .55s cubic-bezier(.22,.72,.23,1);
    transform-origin: 0 0;
    transform-box: view-box;
  }
  .buxu-interval .write-in { animation:buxu-write .4s cubic-bezier(.2,.8,.3,1) both }
  @keyframes buxu-write { from { opacity:0; transform:translateY(5px) } to {opacity:1; transform:translateY(0)} }
  @media (prefers-reduced-motion: reduce) {
    .buxu-interval .motion { transition:none !important }
    .buxu-interval .write-in { animation:none !important }
  }
`

function Label({
  x = 0,
  y = 0,
  children,
  color = ink,
  size = 16,
  weight = 530,
  anchor = 'middle',
  font = sans,
}) {
  return (
    <text
      className="motion"
      x={x}
      y={y}
      fill={color}
      textAnchor={anchor}
      fontWeight={weight}
      fontSize={size}
      fontFamily={font}
    >
      {children}
    </text>
  )
}
function Surface({ title, children, rules = true }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className="buxu-interval"
      viewBox={rules ? '0 47 416 204' : '0 47 416 166'}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        background: paper,
        width: '100%',
        height: 'auto',
        maxWidth: 594,
        display: 'block',
        margin: '0 auto',
      }}
    >
      <title>{title}</title>
      <style>{css}</style>
      {children}
    </svg>
  )
}

function FixedWindow({ i, frame, frames }) {
  const clipId = 'window-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { cells, hot } = frame.rows[0]
  const first = hot[0],
    last = hot.at(-1),
    k = hot.length
  const final = i === frames.length - 1
  const sum = hot.reduce((value, j) => value + cells[j], 0)
  const best = final ? sum : frame.rows[2].cells[0]
  const stride = Math.min(76, 360 / cells.length)
  const x = (j) => 208 + (j - (cells.length - 1) / 2) * stride
  const offset = x(first) - 0.46 * stride
  const box = { y: 73, width: (k - 0.08) * stride, height: 74, rx: 10 }
  const head = '定长窗口  k = ' + k
  const value = '最大和  ' + sign(best)
  let equation
  if (final) {
    const avg = sum / k
    const displayed = Number(avg.toFixed(6))
    equation = sign(sum) + ' ÷ ' + k + (displayed === avg ? ' = ' : ' ≈ ') + sign(displayed)
  } else if (!i) {
    equation = hot.map((j) => (j === first ? sign(cells[j]) : term(cells[j]))).join('') + ' = ' + sign(sum)
  } else {
    const prior = frames[i - 1].rows[1].cells[0]
    const out = cells[first - 1]
    equation = sign(prior) + term(-out) + term(cells[last]) + ' = ' + sign(sum)
  }

  // Move the clip and counter-translate its text by exactly the same distance.
  // Both copies of every digit stay aligned, even midway through a quick seek.
  const numbers = cells.map((n, j) => (
    <text key={j} x={x(j)} y={122}>
      {sign(n)}
    </text>
  ))
  return (
    <Surface title={sentences(head, value, frame.title, frame.text, equation)} rules={false}>
      <defs>
        <clipPath id={clipId}>
          <rect {...box} />
        </clipPath>
      </defs>
      <g fontFamily={sans} fontWeight={550} fontSize={34} letterSpacing="-0.035em" textAnchor="middle">
        <g fill={ink}>{numbers}</g>
        <g className="motion" style={{ transform: move(offset) }}>
          <rect {...box} fill={blue} />
          <g clipPath={'url(#' + clipId + ')'} aria-hidden="true">
            <g className="motion" style={{ transform: move(-offset) }} fill="var(--onspot)">
              {numbers}
            </g>
          </g>
        </g>
      </g>
      <g key={equation} className="write-in">
        <Label x={208} y={188} size={17} weight={560}>
          {equation}
        </Label>
      </g>
    </Surface>
  )
}

// The strip shows exactly one range. Values stay in place while the window
// slides or changes size. Only the insertion preview moves the values apart.
function Strip({ frame, items, active, note, discarded = [], waiting = -1, inserted = -1 }) {
  const id = 'strip-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const step = Math.min(78, 360 / items.length)
  const x = (j) => 208 + (j - (items.length - 1) / 2) * step
  const start = active[0] ?? (waiting >= 0 ? waiting : 0)
  const offset = x(start) - step * 0.46
  const width = Math.max(0, (active.length - 0.08) * step)
  const box = { className: 'motion', y: 73, height: 74, rx: 10, style: { width: width + 'px' } }
  const digits = (inside) =>
    items.map((value, j) => (
      <g
        key={j === inserted ? 'added' : inserted >= 0 && j > inserted ? j - 1 : j}
        className="motion"
        style={{ transform: move(x(j)) }}
      >
        <text
          className="motion"
          y={typeof value === 'number' ? 123 : 120}
          fill={inside ? 'var(--onspot)' : discarded.includes(j) ? low : ink}
        >
          {value}
        </text>
      </g>
    ))
  return (
    <Surface title={sentences(frame.title, frame.text, describe(items), note)}>
      <defs>
        <clipPath id={id}>
          <rect {...box} />
        </clipPath>
      </defs>
      <g fontFamily={sans} fontSize={37} fontWeight={550} textAnchor="middle">
        {digits(false)}
        <g className="motion" style={{ transform: move(offset) }}>
          <rect {...box} fill={blue} />
          <g clipPath={'url(#' + id + ')'} aria-hidden="true">
            <g className="motion" style={{ transform: move(-offset) }}>
              {digits(true)}
            </g>
          </g>
        </g>
      </g>
      {waiting >= 0 && (
        <rect
          x={x(waiting) - step * 0.42}
          y={74}
          width={step * 0.84}
          height={72}
          rx={10}
          stroke={blue}
          strokeWidth={2}
        />
      )}
      {items.map((_, j) => (
        <g key={j} className="motion" style={{ transform: move(x(j)) }}>
          <Label y={175} size={17} color={active.includes(j) ? blue : low}>
            {j}
          </Label>
        </g>
      ))}
      <g className="write-in" key={note}>
        <Label x={208} y={223} size={21} weight={560}>
          {note}
        </Label>
      </g>
    </Surface>
  )
}

function Sliding({ n, i, frame, frames }) {
  const [main] = frame.rows
  const items = main.cells
  const final = i === frames.length - 1
  if (n === 407) {
    // A duplicate waits outside the window until its older copy is gone.
    const pending = !final && frame.line === 8
    const right = main.hot.at(-1)
    const start = final ? main.hot[0] : main.done.length
    const size = right - start + (pending ? 0 : 1)
    const active = seq(size).map((j) => start + j)
    const next = items[right]
    const note = pending
      ? active.some((j) => items[j] === next)
        ? '窗内还有 ' + next + '，继续移走左端'
        : '可以放入新的 ' + next
      : final
        ? items.slice(start, right + 1).join('') + '　长度 ' + size
        : '长度　' + right + ' − ' + start + ' + 1 = ' + size
    return <Strip {...{ frame, items, active, note }} discarded={main.done} waiting={pending ? right : -1} />
  }
  const target = frames[0].rows[1].cells[1]
  const active = final ? main.done : main.hot
  const missing = final && !active.length
  const terms = missing ? items : active.map((j) => items[j])
  const sum = terms.reduce((s, x) => s + x, 0)
  const comparison = sum > target ? ' > ' : ' < '
  let note = (terms.length > 1 ? terms.join(' + ') + ' = ' : '') + sum
  if (sum !== target) note += comparison + target
  if (frame.line === 8) note = '移走左端　' + sum + ' − ' + terms[0] + ' = ' + (sum - terms[0])
  return <Strip {...{ frame, items, active, note }} discarded={final ? [] : main.done} />
}

function Binary({ n, i, v, frame, frames }) {
  const inserting = n === 103
  const last = i === frames.length - 1
  const { cells: items, hot, done } = frame.rows.at(-1)
  const preview = frames.at(-1).rows[0]
  const target = inserting ? preview.cells[preview.hot[0]] : v ? 8 : 7
  const inserted = last && inserting ? hot[0] : -1
  const remaining = seq(items.length).filter((j) => !done.includes(j))
  const checking = i > 0 && (inserting || frame.rows.length === 2)
  const active = checking ? hot : remaining
  let note
  if (inserted >= 0) note = '把 ' + target + ' 放在下标 ' + inserted
  else if (!remaining.length) note = last ? '找不到 ' + target + '，返回 −1' : '没有候选了'
  else if (checking) {
    const mid = hot[0]
    const value = items[mid]
    note =
      value === target
        ? value + ' = ' + target + '　返回下标 ' + mid
        : value < target
          ? value + ' < ' + target + '　往右找'
          : value + ' > ' + target + '　往左找'
  } else {
    const mid = Math.floor((remaining[0] + remaining.at(-1)) / 2)
    note =
      '找 ' + target + '　' + (remaining.length === 1 ? '只剩下标 ' : i ? '再查下标 ' : '先查下标 ') + mid
  }
  return <Strip {...{ frame, items, active, note, inserted }} discarded={done} />
}

export default function Windows({ p, i, v, frame, frames }) {
  const n = Number(p.n)
  if (!windowIds.includes(n) || !frame || !frames?.length) return null
  const View = n === 121 ? FixedWindow : n === 103 || n === 239 ? Binary : Sliding
  return <View key={n + '-' + v} {...{ n, i, v, frame, frames }} />
}
