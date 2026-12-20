/** @jsxImportSource ./localized */
import { chartLabel } from './i18n'
import React, { useMemo } from 'react'

export const waveIds = [503, 508, 509, 514, 516, 627]

const ink = 'var(--ink)',
  spot = 'var(--spot)'
const dim = 'color-mix(in srgb, var(--dim) 78%, var(--ink))'
const quiet = 'var(--mutedLine,var(--line))'
const seq = (n) => Array.from({ length: n }, (_, j) => j)
const gridRows = (f) => f.rows.filter((r) => /^第\d+行$/.test(r.label))
const cells = (f) => gridRows(f).flatMap((r) => r.cells)
const hot = (f, w) => gridRows(f).flatMap((r, y) => (r.hot || []).map((x) => y * w + x))
const row = (f, label) => f.rows.find((r) => r.label === label)
const square = (k, w) => [Math.floor(k / w), k % w]
function neighbours(a, b, w) {
  const [y, x] = square(a, w),
    [r, c] = square(b, w)
  const dx = Math.abs(c - x),
    dy = Math.abs(r - y)
  return dx + dy === 1
}

// Use the recorded lesson snapshots as a timeline rather than advancing a second
// solver clock. All data visible after a seek is derived from the target frame.
function compileGrid(n, frames) {
  const first = cells(frames[0]),
    w = gridRows(frames[0])[0].cells.length,
    h = first.length / w
  const history = [],
    stack = [],
    visited = new Map(),
    onEntry = new Map(),
    groups = [],
    reached = new Map()
  let values = first
  frames.forEach((f, i) => {
    const current = cells(f),
      previous = values,
      probes = hot(f, w)
    const k = probes[0],
      last = i === frames.length - 1
    let back = null,
      arrival = [],
      returning = false,
      descendants = 0
    const edges = []
    if (current.length) values = current
    if (n === 508 || n === 509) {
      // A tie has several incoming shortest edges, but still only one arrival.
      arrival = probes.filter((x) => !reached.has(x))
      for (const x of arrival) {
        for (const [parent, time] of reached) {
          if (time === i - 1 && neighbours(x, parent, w)) edges.push({ a: parent, b: x })
        }
        reached.set(x, i)
      }
    } else if (n === 503 && k != null) {
      if (previous[k] === 1 && current[k] === 0) {
        if (stack.length) edges.push({ a: stack.at(-1), b: k })
        else groups.push(0)
        visited.set(k, groups.length - 1)
        groups[groups.length - 1]++
        onEntry.set(k, visited.size)
        stack.push(k)
        arrival = [k]
      } else {
        // Returning from a recursive child happens before its parent is popped.
        returning = true
        descendants = visited.size - onEntry.get(k)
        const prev = history.at(-1)
        if (prev?.returning && prev.probes[0] !== k) back = { a: prev.probes[0], b: k }
        stack.pop()
      }
    } else if (n === 514) {
      for (const x of probes)
        if (current[x] === '#' && previous[x] === 'O') {
          const parent = [...visited.keys()].reverse().find((m) => neighbours(m, x, w))
          if (parent != null) edges.push({ a: parent, b: x })
          visited.set(x, 0)
        }
      arrival = probes
    } else if (n === 516 && k != null) {
      // A stack push changes a 0 into 水. A pop is the one highlighted cell.
      // The eight-neighbour scan in the reference solution is row-major.
      if (!visited.has(k)) groups.push(0)
      else stack.pop()
      groups[groups.length - 1]++
      visited.set(k, groups.length - 1)
      for (let x = 0; x < current.length; x++)
        if (x !== k && current[x] === '水' && previous[x] === 0) {
          visited.set(x, groups.length - 1)
          stack.push(x)
          edges.push({ a: k, b: x })
        }
      arrival = [k]
    }
    history.push({
      w,
      h,
      values,
      first,
      last,
      arrival,
      probes,
      returning,
      descendants,
      back,
      reached: new Map(reached),
      visited: new Map(visited),
      edges,
      groups: [...groups],
      stack: [...stack],
    })
  })
  return history
}

const styles = `
  .waves-fig { container-type:inline-size; margin:0 auto; width:100%; max-width:527px; padding:12px 4% 10px; color:var(--ink); font-variant-numeric:tabular-nums }
  .waves-fig svg { display:block; width:100%; margin:auto; overflow:visible }
  .waves-fig figcaption { display:flex; gap:.55em; align-items:center; justify-content:center; flex-wrap:wrap; min-height:2em; margin-top:.45em; font-size:clamp(15px,5.5cqi,22px); font-weight:520; text-align:center }
  .waves-fig .pick-orange {cursor:pointer;outline:none}
  .waves-fig .pick-orange:hover .ring, .waves-fig .pick-orange:focus-visible .ring {stroke:var(--spot);stroke-width:1.4px}
  .waves-fig .orange-note{font-size:clamp(14px,4.45cqi,18px);font-weight:500;line-height:1.5;text-wrap:balance}
  .waves-fig .fruit {transition:filter .4s ease; font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
  .waves-fig .spoiled {filter: saturate(.16) brightness(.68)}
  .waves-fig .wv-cell { transition:fill .28s ease }
  .waves-fig .wv-new { animation:wv-arrive .36s cubic-bezier(.2,.6,.24,1) both; transform-origin:center; transform-box:fill-box }
  .waves-fig .wv-link { stroke-dasharray:1 1; animation:wv-travel .3s ease-out both; }
  @keyframes wv-arrive { from { transform:scale(.82); opacity:.35 } }
  @keyframes wv-travel { from {stroke-dashoffset:1} to {stroke-dashoffset:0} }
  @media(prefers-reduced-motion:reduce) { .waves-fig * { animation:none!important; transition:none!important } }
`

function Plot({ frame, width, height, caption, children, interactive = false }) {
  const label = chartLabel(frame)
  return (
    <figure className="waves-fig">
      <style>{styles}</style>
      <svg
        viewBox={'0 0 ' + width + ' ' + height}
        role={interactive ? 'group' : 'img'}
        aria-label={label}
        fill="none"
        textAnchor="middle"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <title>{label}</title>
        {children}
      </svg>
      <figcaption aria-live={interactive ? 'polite' : undefined}>{caption}</figcaption>
    </figure>
  )
}

// Only draw the move made on this step. Older visits are already visible
// in the cells, so their routes do not accumulate as the learner advances.
function Link({ from: [x, y], to: [u, v], offset, active = true }) {
  const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI
  const distance = Math.hypot(v - y, u - x) - 2 * offset
  if (distance <= 0) return null
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') translate(' + offset + ' 0)'}
      stroke={active ? spot : quiet}
    >
      <path
        d={'M0 0H' + distance}
        strokeWidth={active ? 2.5 : 1.8}
        pathLength="1"
        className={active ? 'wv-link' : undefined}
      />
      {active && <path d={'M' + (distance - 4) + ' -3.25l4 3.25-4 3.25'} strokeWidth="2" />}
    </g>
  )
}

function caption(n, state, frame, i) {
  const { last, visited, first, values, groups, arrival, stack, returning, descendants } = state
  const valuesOf = (name) => row(frame, name)?.cells.join('、')
  if (n === 508)
    return last ? '每格到最近的 0 的距离' : i ? '距离　' + (i - 1) + ' + 1 = ' + i : '小圆点表示还没走到'
  if (n === 509) {
    const left = valuesOf('新鲜数')
    return last
      ? Number(left)
        ? '还有 ' + left + ' 个传不到'
        : '没有新鲜橘子了'
      : !i
        ? '变暗的橘子已经坏了，数字是变坏的时间'
        : '新鲜橘子　' + (Number(left) + arrival.length) + ' − ' + arrival.length + ' = ' + left
  }
  if (n === 503)
    return last
      ? '各岛面积　' + valuesOf('各岛面积')
      : returning
        ? '本格 1 + 四周 ' + descendants + ' = ' + (1 + descendants)
        : i
          ? '这座岛已访问 ' + groups.at(-1) + ' 格'
          : '陆地是 1，水面是 0'
  if (n === 514) {
    const filled = values.filter((v, j) => v === 'X' && first[j] === 'O').length
    return !i
      ? '先找边上的 O'
      : filled
        ? '保留 ' + visited.size + ' 格，填掉 ' + filled + ' 格'
        : '已标记 ' + visited.size + ' 个安全格'
  }
  return last
    ? valuesOf('发现顺序') + ' → ' + valuesOf('升序')
    : !i
      ? '0 是水，斜着也能相连'
      : stack.length
        ? '还有 ' + stack.length + ' 格待查'
        : '这一片数完了'
}

function cell(n, k, state) {
  const { values, first, probes, last, arrival, reached, visited, groups, stack } = state
  const value = values[k]
  const current = probes.includes(k)
  const seen = visited.has(k)
  if (n === 509) {
    // A gap in the board is an empty cell, never a transmission route.
    if (value === '·') return { empty: true }
    return {
      text: reached.get(k) ?? '鲜',
      active: last ? value === '鲜' : arrival.includes(k),
      seen: reached.has(k),
    }
  }
  if (n === 508)
    return { text: value, active: arrival.includes(k), muted: value === '·', seen: !last && reached.has(k) }
  if (n === 503) {
    const largest = last && seen && groups[visited.get(k)] === Math.max(...groups)
    return { text: value, active: current || largest, muted: first[k] === 0, seen }
  }
  if (n === 514) return { text: value, active: current, seen, muted: value === 'X' }
  return { text: value, active: current, muted: !seen && value !== 0, seen, pending: stack.includes(k) }
}

function Orange({ at, active }) {
  const rotten = at != null
  return (
    <g>
      <title>{rotten ? (at === 0 ? '一开始就坏了' : '第 ' + at + ' 分钟变坏') : '新鲜橘子'}</title>
      {active && <circle className="wv-new" r="21" stroke={spot} strokeWidth="1.8" fill="var(--tint)" />}
      <text className={'fruit' + (rotten ? ' spoiled' : '')} x="0" y="11" fontSize="30" fill={ink}>
        🍊
      </text>
      {rotten && (
        <g transform="translate(14 14)">
          <circle r="9" fill={active ? spot : ink} stroke="var(--panel)" strokeWidth="1.25" />
          <text fill={active ? 'var(--onspot)' : 'var(--onink)'} fontWeight="640" fontSize="12" y="4.2">
            {at}
          </text>
        </g>
      )}
    </g>
  )
}

function Board({ n, i, frame, frames }) {
  const states = useMemo(() => compileGrid(n, frames), [n, frames])
  const state = states[i]
  const { w, h, values, edges, back } = state
  const [selection, select] = React.useState(null)
  React.useEffect(() => select(null), [i])
  const picked = selection?.frame === frame ? selection.k : null
  const canPick = n === 509 && !state.last && values.includes('鲜')
  const routes = picked == null ? [] : states[i + 1].edges.filter((e) => e.b === picked)
  const note =
    picked == null
      ? null
      : routes.length === 0
        ? '下一分钟还是新鲜的。上下左右都没有坏橘子。'
        : routes.length === 1
          ? '下一分钟会变坏。它挨着一个坏橘子。'
          : '两边都能传到，下一分钟只算它一次。'
  const pitch = h === 4 ? 52 : 60
  const side = pitch - 16
  const width = 318,
    height = pitch * h + 8
  const pt = (k) => [
    width / 2 + ((k % w) - (w - 1) / 2) * pitch,
    height / 2 + (Math.floor(k / w) - (h - 1) / 2) * pitch,
  ]
  const transitions = picked != null ? routes : back ? [back] : edges
  return (
    <Plot
      {...{ frame, width, height }}
      interactive={canPick}
      caption={note ? <span className="orange-note">{note}</span> : caption(n, state, frame, i)}
    >
      {n === 514 && !i && (
        <rect
          x={(width - w * pitch) / 2}
          y="4"
          rx="10"
          width={w * pitch}
          height={h * pitch}
          stroke={spot}
          strokeWidth="1.6"
        />
      )}
      {transitions.map(({ a, b }) => (
        <Link
          key={i + '-' + a + '-' + b}
          from={pt(a)}
          to={pt(b)}
          offset={(side / 2 + 2) * (Math.abs(a - b) === 1 || Math.abs(a - b) === w ? 1 : 1.28)}
        />
      ))}
      {values.map((_, k) => {
        const { text, active, seen, muted, pending, empty } = cell(n, k, state)
        if (empty) return null
        const [x, y] = pt(k)
        if (n === 509) {
          const fresh = canPick && values[k] === '鲜'
          const toggle = () => select(picked === k ? null : { frame, k })
          const action = fresh
            ? {
                role: 'button',
                tabIndex: 0,
                className: 'pick-orange',
                'aria-label':
                  '第 ' + (Math.floor(k / w) + 1) + ' 行第 ' + ((k % w) + 1) + ' 列，预测下一分钟',
                'aria-pressed': picked === k,
                onClick: toggle,
                onKeyDown: (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggle()
                  }
                },
              }
            : {}
          return (
            <g key={k} {...action} transform={'translate(' + x + ' ' + y + ')'}>
              {fresh && <circle r="22" className="ring" fill="transparent" />}
              <Orange at={state.reached.get(k)} active={picked !== null ? picked === k : active} />
            </g>
          )
        }
        return (
          <g key={k} transform={'translate(' + x + ' ' + y + ')'}>
            <rect
              key={active ? i : 'rest'}
              x={-side / 2}
              y={-side / 2}
              width={side}
              height={side}
              rx={side * 0.17}
              fill={active ? spot : seen ? 'var(--tint)' : 'var(--soft)'}
              stroke={pending ? spot : undefined}
              strokeWidth="1.4"
              className={active ? 'wv-new' : 'wv-cell'}
            />
            <text
              y=".35em"
              fontWeight={active ? 630 : 530}
              fontSize={side * 0.55}
              fill={active ? 'var(--onspot)' : seen ? spot : muted ? dim : ink}
            >
              {text}
            </text>
          </g>
        )
      })}
    </Plot>
  )
}

// Reveal only the matrix row being scanned. The network itself stays put.
function Cities({ i, frame, frames }) {
  const province = row(frame, '所属省').cells
  const count = province.length
  const cur = row(frame, '城市').hot[0]
  const scan = row(frame, '连接行')
  const next = scan?.hot || []
  const matrix = useMemo(() => {
    const matrix = []
    for (const f of frames) if (row(f, '连接行')) matrix[row(f, '城市').hot[0]] = row(f, '连接行').cells
    return matrix
  }, [frames])
  const edges = matrix.flatMap((r, a) => r.flatMap((v, b) => (v && a < b ? [[a, b]] : [])))
  const final = i === frames.length - 1
  const groups = [...new Set(province.filter((n) => n !== '·'))]
  const pt = (j) => [180 + (j - (count - 1) / 2) * 88, 90]
  const detail = scan ? (
    <>
      <span style={{ color: dim }}>第 {cur + 1} 行</span>
      {scan.cells.map((v, j) => (
        <span
          key={j}
          style={{ fontWeight: next.includes(j) ? 650 : 500, color: next.includes(j) ? spot : ink }}
        >
          {v}
        </span>
      ))}
    </>
  ) : final ? (
    groups
      .map((group) => province.flatMap((value, j) => (value === group ? [j + 1] : [])).join('、'))
      .join('　/　')
  ) : (
    '第 ' + groups.length + ' 个省'
  )
  return (
    <Plot frame={frame} width={360} height={151} caption={detail}>
      {edges.map(([a, b]) => {
        const fresh = (cur === a && next.includes(b)) || (cur === b && next.includes(a))
        return (
          <Link
            key={a + '-' + b}
            from={pt(fresh ? cur : a)}
            to={pt(fresh && cur === b ? a : b)}
            active={fresh}
            offset={30}
          />
        )
      })}
      {groups.map((g) => {
        const members = seq(count).filter((j) => province[j] === g)
        const x = members.map((j) => pt(j)[0]).reduce((a, b) => a + b, 0) / members.length
        return (
          <text x={x} y="34" key={g} fontSize="17" fontWeight="550" fill={dim}>
            省 {g}
          </text>
        )
      })}
      {province.map((group, j) => {
        const [x, y] = pt(j)
        const active = j === cur || next.includes(j)
        const known = group !== '·'
        return (
          <g key={j} transform={'translate(' + x + ' ' + y + ')'}>
            <circle
              r="27"
              fill={active ? spot : known ? 'var(--tint)' : 'var(--soft)'}
              className={active ? 'wv-new' : 'wv-cell'}
            />
            <text
              fontWeight="580"
              fontSize="28"
              y=".35em"
              fill={active ? 'var(--onspot)' : known ? spot : ink}
            >
              {j + 1}
            </text>
          </g>
        )
      })}
    </Plot>
  )
}

export default function Waves({ p, i, v, frame, frames }) {
  const n = Number(p.n)
  if (!waveIds.includes(n) || !frame || !frames?.length) return null
  const View = n === 627 ? Cities : Board
  return <View key={n + '-' + v} {...{ n, i, frame, frames }} />
}
