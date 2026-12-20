/** @jsxImportSource ./localized */
import { chartLabel } from './i18n'
import React from 'react'
import './Matrix.css'

export const matrixIds = [127, 211, 227, 310, 313, 315, 322, 328, 329, 415]
const blue = 'var(--spot)',
  ink = 'var(--ink)',
  dim = 'var(--dim)'
const tint = 'color-mix(in srgb, var(--spot) 12%, var(--panel))'
const sign = (n) => String(n).replaceAll('-', '−')
const sum = (a) => a.reduce((s, n) => s + n, 0)
const values = (rows) => rows.map((row) => row.cells)
const grid = (f) => f.rows.filter((row) => row.label.includes('行') && row.label !== '滚动行')
const marked = (rows, field = 'hot') => rows.flatMap((r, y) => r[field].map((x) => y * r.cells.length + x))
const xy = (id, cols) => '(' + Math.floor(id / cols) + ', ' + (id % cols) + ')'
const coord = (id, cols) =>
  id
    .split(',')
    .map(Number)
    .reduce((r, c) => r * cols + c)
const at = (x, y) => 'translate(' + x + 'px,' + y + 'px)'
const calc = (nums) => (nums.length === 1 ? '0 + ' : '') + nums.join(' + ') + ' = ' + sum(nums)

function Num({ x = 180, y, text, size = 22, fill = ink, weight = 550, delay = 0, enter = false }) {
  return (
    <text
      x={x}
      y={y + size * 0.35}
      fill={fill}
      fontSize={size}
      fontWeight={weight}
      className={enter ? 'mx-enter' : undefined}
      style={{ animationDelay: delay + 'ms' }}
    >
      {sign(text)}
    </text>
  )
}
function Equation({ y = 215, text }) {
  return <Num key={text} text={text} size={20} y={y} enter />
}
function Brackets({ x, y, w, h }) {
  return (
    <path
      stroke="var(--mutedLine)"
      strokeWidth="1.5"
      d={`M${x - w / 2 + 6} ${y - h / 2}h-6v${h}h6 M${x + w / 2 - 6} ${y - h / 2}h6v${h}h-6`}
    />
  )
}

// All addresses below are row-major offsets. Each square keeps its identity
// as the animation changes, including when the learner drags the time slider.
function Board({
  data,
  x = 180,
  y = 92,
  step = 54,
  active = [],
  past = [],
  outline = [],
  trace = [],
  links = [],
  target,
  brackets = true,
  tiles = false,
  scan = false,
  row = -1,
  bounds,
}) {
  const cols = data[0].length,
    rows = data.length
  const pos = (id) => [
    x + ((id % cols) - (cols - 1) / 2) * step,
    y + (Math.floor(id / cols) - (rows - 1) / 2) * step,
  ]
  const box = step * 0.79
  const [top, bottom, left, right] = bounds || []
  const hasBox = top <= bottom && left <= right
  const corners = hasBox && pos(top * cols + left)
  const side = step * 0.49
  const sides = trace.slice(1).map((to, k) => [trace[k], to])
  return (
    <g>
      {brackets && <Brackets x={x} y={y} w={cols * step + 4} h={rows * step - 2} />}
      {row >= 0 && (
        <rect
          className="mx-move"
          x={(-cols * step) / 2}
          y={-box / 2}
          width={cols * step}
          height={box}
          rx="7"
          fill="var(--soft)"
          style={{ transform: at(x, pos(row * cols)[1]) }}
        />
      )}
      {hasBox && (
        <rect
          className="mx-bounds"
          x={corners[0] - side}
          y={corners[1] - side}
          width={(right - left) * step + 2 * side}
          height={(bottom - top) * step + 2 * side}
          rx="8"
          stroke={blue}
          strokeWidth="1.25"
          opacity=".56"
        />
      )}
      {sides.map(([a, b], k) => {
        const [x1, y1] = pos(a),
          [x2, y2] = pos(b)
        const accent = active.includes(a) && active.includes(b)
        return (
          <line
            key={k}
            x1={x1}
            x2={x2}
            y1={y1}
            y2={y2}
            stroke={accent ? blue : tint}
            strokeWidth={step * 0.34}
            className={accent ? 'mx-stroke' : ''}
            pathLength="1"
            style={{ animationDelay: Math.max(0, active.indexOf(b)) * 75 + 'ms' }}
          />
        )
      })}
      {data.flat().map((n, j) => {
        const [cx, cy] = pos(j),
          focus = active.includes(j),
          written = past.includes(j)
        const empty = n === '·'
        const delay = scan && focus ? active.indexOf(j) * 75 : 0
        return (
          <g key={j} data-cell={j} data-active={focus || undefined} transform={`translate(${cx} ${cy})`}>
            <rect
              className="mx-cell"
              x={-box / 2}
              y={-box / 2}
              width={box}
              height={box}
              rx={step * 0.14}
              fill={focus ? blue : written ? tint : tiles ? 'var(--soft)' : 'transparent'}
              style={{ transitionDelay: delay + 'ms' }}
            />
            <Num
              text={n}
              size={step * (empty ? 0.46 : 0.51)}
              x={0}
              y={0}
              weight={focus ? 640 : 540}
              fill={focus ? 'var(--onspot)' : written ? blue : empty ? 'var(--mutedLine)' : ink}
              key={String(n)}
              enter={focus && scan}
              delay={delay}
            />
          </g>
        )
      })}
      {outline.map((id, index) => (
        <rect
          key={index}
          className="mx-move"
          x={-box / 2}
          y={-box / 2}
          width={box}
          height={box}
          rx={step * 0.14}
          stroke={blue}
          strokeWidth="1.6"
          style={{ transform: at(...pos(id)) }}
        />
      ))}
      {target != null && (
        <rect
          x={-box / 2}
          y={-box / 2}
          width={box}
          height={box}
          rx={step * 0.14}
          stroke={blue}
          strokeWidth="1.7"
          strokeDasharray="4 4"
          className="mx-move"
          style={{ transform: at(...pos(target)) }}
        />
      )}
      {links.map(([a, b]) => {
        const [ax, ay] = pos(a),
          [bx, by] = pos(b)
        const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI
        return (
          <g key={a + '-' + b} transform={`translate(${(ax + bx) / 2} ${(ay + by) / 2}) rotate(${angle})`}>
            <path
              d="M-5 0H4 M0 -4L4 0 0 4"
              stroke={blue}
              strokeWidth="1.8"
              className="mx-stroke"
              pathLength="1"
            />
          </g>
        )
      })}
    </g>
  )
}

function Diagonal({ frame, i }) {
  const data = values(frame.rows)
  const cells = data.map((r, j) => r[j]).slice(0, i + 1)
  return (
    <>
      <Board
        data={data}
        active={marked(frame.rows)}
        past={marked(frame.rows, 'done')}
        trace={cells.map((_, j) => j * (data.length + 1))}
      />
      <Equation text={calc(cells)} />
    </>
  )
}

function Negatives({ frame, i, final }) {
  const rows = grid(frame)
  const counts = rows.slice(0, i).map((r) => r.cells.filter((x) => x < 0).length)
  const negatives = marked(rows, 'done')
  return (
    <>
      <Board
        data={values(rows)}
        row={final ? -1 : i - 1}
        active={final ? negatives : marked(rows)}
        past={negatives}
      />
      <Equation text={i ? calc(counts) : 'x < 0'} />
    </>
  )
}

function Plus({ frames, frame, final }) {
  const source = frames[0].rows
  const h = source.length / 3
  const first = values(source.slice(0, h)),
    second = values(source.slice(h, 2 * h))
  const result = frame.rows.slice(-h)
  const hot = marked(result)
  return (
    <>
      <Board data={first} x={90} y={52} step={45} outline={hot} />
      <Num text="+" size={25} y={52} />
      <Board data={second} x={270} y={52} step={45} outline={hot} />
      <Num text="=" x={180} y={117} size={24} fill={dim} />
      <Board data={values(result)} y={182} step={45} active={final ? marked(result, 'done') : hot} />
    </>
  )
}

// Restore the rolled row on the final frame, which only stores the answer.
function Paths({ frame, frames, final, i }) {
  const rows = grid(frame),
    data = values(rows),
    cols = data[0].length
  const roll = (final ? frames.at(-2) : frame).rows.at(-1)
  const reading = roll.marks[roll.hot.at(-1)] === '上' && !final
  const hot = marked(rows)
  const target = final ? data.length * cols - 1 : reading ? hot[0] + cols : hot[0]
  const input = i && !final ? [target - cols, target - 1] : []
  const args = input.map((j) => data.flat()[j])
  const equation = !i
    ? '1'
    : final
      ? String(roll.cells.at(-1))
      : args.join(' + ') + ' = ' + (reading ? '?' : sum(args))
  const active = !i ? data.flat().flatMap((n, j) => (n === 1 ? [j] : [])) : reading ? [] : [target]
  return (
    <>
      <Board
        data={data}
        y={76}
        step={46}
        active={active}
        past={input}
        links={input.map((n) => [n, target])}
        target={reading ? target : null}
      />
      <path d="M76 159H284" stroke="var(--line)" strokeWidth="1.4" />
      <Board data={[roll.cells]} y={190} step={46} active={final ? [cols - 1] : roll.hot} />
      {!!i && <Equation y={244} text={equation} />}
    </>
  )
}

// Rows expose visits grouped by row. Restore their order along the current
// diagonal, or up the left side of the spiral, before joining their centres.
function segment(f, k, zigzag) {
  const rows = grid(f),
    cols = rows[0].cells.length
  const ids = marked(rows)
  if (zigzag) return ids.sort((a, b) => (k % 2 ? b - a : a - b))
  if (k % 4 === 0) return ids.sort((a, b) => b - a)
  if (k % 4 === 3) return ids.sort((a, b) => (b % cols) - (a % cols))
  return ids
}
function Scan({ frame, frames, i, final, p }) {
  const zigzag = p.n === 313,
    filling = p.n === 328
  const data = values(grid(filling ? frame : frames[0]))
  const n = data.length * data[0].length
  const chunks = frames.slice(1, Math.min(frames.length - 1, i + 1)).map((f, j) => segment(f, j + 1, zigzag))
  const order = chunks.flat(),
    current = final ? [] : chunks.at(-1) || []
  const vector = order.map((j) => data.flat()[j])
  const bounds = frame.rows.find((r) => r.label === '边界')?.cells
  const step = data.length === 4 ? 44 : 52
  const per = n <= 9 ? n : 8,
    stride = 36
  return (
    <>
      <Board
        data={data}
        y={95}
        step={step}
        scan
        brackets={zigzag}
        trace={order}
        bounds={bounds}
        active={current}
        past={order}
        outline={i === 0 ? [0] : []}
      />
      {filling ? (
        <Equation
          y={222}
          text={
            final
              ? data.length + ' × ' + data.length + ' = ' + n
              : i
                ? current.map((j) => data.flat()[j]).join(' → ')
                : frames[1].rows.at(-1).cells.join(' → ')
          }
        />
      ) : (
        Array.from({ length: n }, (_, k) => {
          const j = k % per,
            r = Math.floor(k / per),
            recent = k >= order.length - current.length && k < order.length
          return (
            <Num
              key={k + '-' + vector[k]}
              x={180 + (j - (per - 1) / 2) * stride}
              y={220 + r * 30}
              text={vector[k] ?? '·'}
              size={19}
              weight={recent ? 680 : 530}
              enter={recent}
              delay={recent ? (k - order.length + current.length) * 75 : 0}
              fill={recent ? blue : vector[k] != null ? ink : 'var(--mutedLine)'}
            />
          )
        })
      )}
    </>
  )
}

function Rotation({ frame, frames, final, i }) {
  const data = values(frames[0].rows.filter((r) => r.label.startsWith('原')))
  const output = frame.rows.filter((r) => r.label.startsWith('新'))
  const rows = data.length,
    cols = data[0].length
  const a = marked(frame.rows.filter((r) => r.label.startsWith('原'))),
    b = marked(output)
  const sizes = rows + ' × ' + cols + '   →   ' + cols + ' × ' + rows
  return (
    <>
      <Board
        data={data}
        x={30 + cols * 19.5}
        y={92}
        step={39}
        outline={a}
        past={final ? data[0].map((_, j) => j) : []}
      />
      <path
        stroke={blue}
        d="M169 95a11 11 0 1 1 19 3m-1 -7 1 7 7 -1"
        strokeWidth="2.2"
        transform={`translate(${(cols - rows) * 19.5} 0)`}
      />
      <Board
        data={values(output)}
        x={330 - rows * 19.5}
        y={92}
        step={39}
        active={b}
        past={final ? output.map((_, r) => r * rows + rows - 1) : []}
      />
      <Equation text={!i || final ? sizes : xy(a[0], cols) + '   →   ' + xy(b[0], rows)} />
    </>
  )
}

function Flood({ frame, frames, i, final }) {
  const rows = grid(frame),
    data = values(rows),
    cols = data[0].length
  const stack = (f) => (f.rows.find((r) => r.label === '递归栈')?.cells || []).map((id) => coord(id, cols))
  const path = stack(frame),
    hot = marked(rows)[0]
  const changed = marked(rows, 'done')
  const source = marked(grid(frames[0]))[0]
  const old = values(grid(frames[0])).flat()[source],
    color = values(grid(frames[1])).flat()[source]
  const blocked = hot != null && i > 0 && data.flat()[hot] !== color
  const returning = !final && hot == null
  const back = returning ? stack(frames[i - 1]).at(-1) : null
  const focus = blocked ? path.at(-1) : (hot ?? path.at(-1))
  const links = path.slice(1).map((to, j) => [path[j], to])
  if (returning) links.push([back, focus])
  const caption = final
    ? changed.length + ' 格'
    : blocked
      ? data.flat()[hot] + ' ≠ ' + old
      : returning
        ? xy(back, cols) + ' → ' + xy(focus, cols)
        : old + ' → ' + color
  return (
    <>
      <Board
        data={data}
        step={56}
        tiles
        brackets={false}
        past={changed}
        active={final ? changed : focus != null ? [focus] : []}
        target={blocked ? hot : null}
        links={links}
      />
      <Equation text={caption} />
    </>
  )
}

function Cheapest({ frame, frames, final, i }) {
  const data = values(frame.rows),
    valuesNow = data.flat(),
    cols = data[0].length
  const hot = marked(frame.rows).sort((a, b) => a - b)
  if (final)
    return (
      <>
        <Board data={data} active={hot} trace={hot} scan />
        <Equation text={calc(hot.map((j) => valuesNow[j]))} />
      </>
    )
  const j = hot[0] ?? 0
  const input = [...(j >= cols ? [j - cols] : []), ...(j % cols ? [j - 1] : [])]
  const costs = input.map((k) => valuesNow[k])
  const best = costs.length ? Math.min(...costs) : 0
  const chosen = input.filter((k) => valuesNow[k] === best)
  const original = values(frames[0].rows).flat()[j]
  const term = costs.length === 2 ? 'min(' + costs.join(', ') + ')' : String(best)
  return (
    <>
      <Board
        data={data}
        active={hot}
        past={chosen}
        target={!i ? 0 : null}
        links={chosen.map((k) => [k, j])}
        outline={input.filter((k) => !chosen.includes(k))}
      />
      {i > 0 && <Equation text={term + ' + ' + original + ' = ' + valuesNow[j]} />}
    </>
  )
}

const scenes = {
  127: Diagonal,
  211: Negatives,
  227: Plus,
  310: Paths,
  313: Scan,
  315: Scan,
  322: Rotation,
  328: Scan,
  329: Flood,
  415: Cheapest,
}
export default function Matrix({ p, i, v, frames, frame = frames[i] }) {
  const Scene = scenes[p.n]
  const height = p.n === 310 || (p.n === 313 && frames[0].rows.length === 4) ? 270 : 238
  return (
    <svg
      className="mx-board"
      viewBox={'0 0 360 ' + height}
      role="img"
      aria-label={chartLabel(frame)}
      fill="none"
      fontFamily="Inter, system-ui, sans-serif"
      textAnchor="middle"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Scene key={v} frame={frame} frames={frames} i={i} p={p} final={i === frames.length - 1} />
    </svg>
  )
}
