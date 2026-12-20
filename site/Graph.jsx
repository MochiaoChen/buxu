/** @jsxImportSource ./localized */
import { describe, sentences } from './i18n'
import React from 'react'

// Every mark is derived from this frame. The animations describe a transition
// only: seek, change example and reduced motion all land on the same picture.
const ink = 'var(--ink)',
  paper = 'var(--paper)',
  blue = 'var(--spot)',
  inverse = 'var(--onspot)'
const faint = 'var(--line)',
  dim = 'var(--dim)',
  ghost = 'var(--mutedLine)'
const seq = (n, fn) => Array.from({ length: n }, (_, k) => fn(k))
const spread = (count, left, right) => (j) => left + (j * (right - left)) / Math.max(count - 1, 1)
const pathOf = (ids, x, y) => ids.map((j, i) => (i ? 'L' : 'M') + x(j) + ' ' + y(j)).join(' ')
const style = `
  @media (prefers-reduced-motion:no-preference) {
    .lessonPlot text,.lessonPlot rect,.lessonPlot circle,.lessonPlot .glide {
      transition: fill .22s, stroke .22s, transform .38s cubic-bezier(.23,.76,.19,1), opacity .22s;
    }
    .lessonPlot .reach { transition: width .38s cubic-bezier(.2,.8,.3,1) }
    .lessonPlot .trace-edge { stroke-dasharray:1; animation:plotEdge .42s cubic-bezier(.25,.68,.35,1) backwards }
    .lessonPlot .readout { animation:plotRead .30s ease-out backwards }
  }
  @keyframes plotEdge { from { stroke-dashoffset: 1; } }
  @keyframes plotRead { from {opacity:0; translate:0 4px;} }
`

function Text({ x, y, children, color = ink, size = 18, weight = 540, anchor = 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontWeight={weight}>
      {children}
    </text>
  )
}
function Plot({ label, children, height = 228 }) {
  return (
    <svg
      role="img"
      aria-label={label}
      className="lessonPlot"
      viewBox={'0 0 416 ' + height}
      style={{
        width: '100%',
        height: 'auto',
        maxWidth: 650,
        display: 'block',
        margin: '0 auto',
        fontFamily: 'Inter, "PingFang SC", system-ui, sans-serif',
        fontVariantNumeric: 'tabular-nums',
      }}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>{label}</title>
      <style>{style}</style>
      {children}
    </svg>
  )
}
function Readout({ text, y = 208, size = 22 }) {
  return (
    <g key={text} className="readout">
      <Text x={208} y={y} size={size} weight={590}>
        {text}
      </Text>
    </g>
  )
}

function Prices({ i, frame }) {
  const a = frame.rows.find((r) => r.label === '价格').cells
  const seen = Math.min(i, a.length),
    last = i > a.length
  let low = 0,
    best = 0,
    buy = -1,
    sell = -1
  for (let j = 0; j < seen; j++) {
    if (a[j] < a[low]) low = j
    if (a[j] - a[low] > best) {
      best = a[j] - a[low]
      buy = low
      sell = j
    }
  }
  const from = last ? buy : low,
    to = last ? sell : seen - 1
  const gain = to > from ? a[to] - a[from] : 0
  const x = spread(a.length, 36, 380),
    y = (j) => 136 - (a[j] - 1) * 15
  const caption = last
    ? best
      ? '最高利润  ' + a[to] + ' − ' + a[from] + ' = ' + best
      : '不交易，利润 0'
    : gain
      ? '今日  ' + a[to] + ' − ' + a[from] + ' = ' + gain + '　最高  ' + best
      : seen
        ? '最低价  ' + a[low] + '　最高利润  ' + best
        : '每天的价格'
  return (
    <Plot label={sentences(describe('每日价格', a), caption)}>
      <path
        d={pathOf(
          a.map((_, k) => k),
          x,
          y,
        )}
        stroke={ghost}
        strokeWidth="2.5"
      />
      {seq(Math.max(0, seen - 1), (k) => (
        <path
          key={k}
          className="trace-edge"
          pathLength="1"
          d={pathOf([k, k + 1], x, y)}
          stroke={ink}
          strokeWidth="2.5"
        />
      ))}
      {gain > 0 && (
        <path
          key={to}
          d={`M${x(from)} ${y(from)}H${x(to)}V${y(to)}`}
          stroke={blue}
          strokeWidth="2"
          strokeDasharray="4 5"
        />
      )}
      {a.map((v, j) => {
        const pick = seen > 0 && (j === from || j === to)
        const tag =
          last && j === buy
            ? '买入'
            : last && j === sell
              ? '卖出'
              : pick && j === from
                ? '最低'
                : pick
                  ? '今日'
                  : j + 1 + ' 日'
        return (
          <g key={j}>
            <circle
              cx={x(j)}
              cy={y(j)}
              r={pick ? 7 : 4.6}
              stroke={paper}
              fill={pick ? blue : j < seen ? ink : ghost}
              strokeWidth="1.3"
            />
            <g stroke={paper} paintOrder="stroke" strokeWidth="4">
              <Text x={x(j)} y={y(j) - 13} size={24} weight={610} color={pick ? blue : ink}>
                {v}
              </Text>
            </g>
            <Text x={x(j)} y={169} size={16} color={pick ? blue : dim} weight={pick ? 650 : 490}>
              {tag}
            </Text>
          </g>
        )
      })}
      <Readout text={caption} />
    </Plot>
  )
}

function Ball({ dot, flight }) {
  const marker = React.useRef(null)
  React.useLayoutEffect(() => {
    if (!flight || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { width, h, first } = flight
    // Equal time increments, not equal arc lengths: horizontal speed is
    // constant and vertical speed is zero at the apex.
    const keyframes = seq(33, (k) => {
      const u = k / 32
      const dy = first ? h * (u * u - 1) : -4 * h * u * (1 - u)
      return { transform: `translate(${(u - 1) * width}px,${dy}px)` }
    })
    const run = marker.current.animate(keyframes, { duration: 610, easing: 'linear' })
    return () => run.cancel()
  }, [flight?.width, flight?.h, flight?.first])
  return <circle ref={marker} cx={dot[0]} cy={dot[1]} r="7" fill={blue} stroke={paper} strokeWidth="1.5" />
}

function Rebounds({ i, v, frame }) {
  const hit = frame.rows.find((r) => r.label === '落地次数')
  const count = hit ? hit.cells.at(-1) : v ? Math.min(10, i) : 0
  const final = hit?.cells.length === 2
  // The first fall and the last ascent each cover half a parabola. Durations
  // scale with sqrt(height). Keep the latest three flights when zooming in.
  const zoom = count >= 5,
    start = zoom ? count - 3 : 0,
    end = zoom ? Math.min(11, count + 1) : 5
  const duration = (k) => (k === 0 || k === 10 ? 1 : 2) * 2 ** (-k / 2)
  const total = seq(end - start, (j) => duration(j + start)).reduce((a, b) => a + b, 0)
  const base = 149,
    peak = 106,
    ceiling = 100 * 2 ** -start
  let left = 45,
    flight,
    dot = [left, base - peak]
  const arcs = seq(end - start, (j) => {
    const k = start + j,
      right = left + (337 * duration(k)) / total,
      mid = (left + right) / 2
    const h = peak * 2 ** (start - k)
    const d =
      k === 0
        ? `M${left} ${base - h} Q${mid} ${base - h} ${right} ${base}`
        : k === 10
          ? `M${left} ${base} Q${mid} ${base - h} ${right} ${base - h}`
          : `M${left} ${base} Q${mid} ${base - 2 * h} ${right} ${base}`
    const current = k === count - 1
    if (current) {
      flight = { width: right - left, h, first: k === 0 }
      dot = [right, base]
    }
    left = right
    const color = current ? blue : k < count ? ink : ghost
    return (
      <g key={k}>
        <path
          d={d}
          stroke={color}
          strokeWidth={current ? 3.4 : 2.2}
          strokeDasharray={k < count ? undefined : '5 5'}
        />
        {k < 10 && (
          <Text x={right} y={176} color={current ? blue : dim} weight={current ? 680 : 500} size={17}>
            {k + 1}
          </Text>
        )}
      </g>
    )
  })
  const distance = count ? 100 + 200 * (1 - 2 ** (1 - count)) : 0
  const summary = final ? '第 10 次落地后，虚线不计入路程' : '已走 ' + distance + ' 米'
  const next = count ? '反弹 ' + 100 * 2 ** -count + ' 米' : '从静止开始'
  return (
    <Plot label={sentences('小球轨迹，横轴为落地次数。', summary, next)} height={240}>
      <Text x={19} y={27} anchor="start" color={dim} size={17}>
        {(zoom ? '局部放大　' : '') + ceiling + ' 米'}
      </Text>
      <path d="M19 149H398" stroke={faint} strokeWidth="2" />
      <Text x={19} y={176} anchor="start" color={dim} size={16}>
        落地
      </Text>
      {arcs}
      <Ball key={count} dot={dot} flight={final ? null : flight} />
      {final ? (
        <Readout text={summary} y={218} size={19} />
      ) : (
        <>
          <Text x={19} y={218} anchor="start" size={17} weight={610}>
            {summary}
          </Text>
          <Text x={397} y={218} anchor="end" size={17} color={blue} weight={610}>
            {next}
          </Text>
        </>
      )}
    </Plot>
  )
}

function CircleCount({ i, frame }) {
  const remain = frame.rows.find((r) => r.label === '剩余人数')?.cells[0] ?? (i ? 1 : 34)
  const alive = seq(34, (j) => j + 1),
    speakers = frame.rows.find((r) => r.label === '报数人')?.cells
  let first = 0
  while (alive.length > remain) {
    first = (first + 2) % alive.length
    alive.splice(first, 1)
  }
  const exit = speakers?.[2],
    start = alive[first % remain],
    final = i && !speakers
  const ids = speakers ?? [1, 2, 3]
  const action = remain === 1 ? start + ' 号留下' : exit ? start + ' 号接着报 1' : '从 1 号开始'
  return (
    <Plot
      height={212}
      label={sentences(final ? '' : describe('报数顺序', ids), action, '还剩 ' + remain + ' 人。')}
    >
      {seq(34, (j) => {
        const id = j + 1,
          angle = (j * Math.PI) / 17,
          sin = Math.sin(angle),
          cos = Math.cos(angle)
        const x = 100 + 73 * sin,
          y = 105 - 73 * cos,
          next = id === start
        return (
          <g key={id}>
            {id === exit ? (
              <path d={`M${x - 3.5} ${y - 3.5}l7 7m0 -7l-7 7`} stroke={blue} strokeWidth="2.7" />
            ) : (
              <circle
                cx={x}
                cy={y}
                r={next ? 5.8 : alive.includes(id) ? 4.4 : 2.7}
                fill={next ? blue : alive.includes(id) ? ink : ghost}
              />
            )}
            {next && (
              <Text x={100 + 93 * sin} y={111 - 93 * cos} color={blue} size={17} weight={660}>
                {id}
              </Text>
            )}
          </g>
        )
      })}
      <Text x={100} y={109} size={43} weight={595}>
        {remain}
      </Text>
      <Text x={100} y={136} size={16} color={dim}>
        剩余人数
      </Text>
      {final ? (
        <>
          <Text x={305} y={100} size={48} color={blue} weight={610}>
            {start}
          </Text>
          <Text x={305} y={138} size={18}>
            最后的编号
          </Text>
        </>
      ) : (
        <>
          {ids.map((id, j) => {
            const x = 237 + 67 * j
            return (
              <g key={j}>
                <Text x={x} y={57} size={16} color={dim}>
                  {'报 ' + (j + 1)}
                </Text>
                {j === 2 && <rect x={x - 26} y="72" width="52" height="54" rx="9" fill={blue} />}
                <Text x={x} y={109} size={28} weight={585} color={j === 2 ? inverse : ink}>
                  {id}
                </Text>
              </g>
            )
          })}
          <Text x={304} y={166} color={blue} size={19} weight={600}>
            {action}
          </Text>
        </>
      )}
    </Plot>
  )
}

function Houses({ i, frame }) {
  const cash = frame.rows[0].cells,
    cur = frame.rows[0].hot[0]
  const x = spread(cash.length, 54, 362),
    final = i > cash.length
  const dp = frame.rows.find((r) => r.label === '最优')?.cells
  const selected = final ? frame.rows[0].done.slice() : []
  // Backtrack only within the prefix that has been processed. Keep the
  // previous solution on ties, exactly as in the lesson's two-register DP.
  for (let j = cur; j >= 0; ) {
    if (dp[j] > (dp[j - 1] ?? 0)) {
      selected.unshift(j)
      j -= 2
    } else j--
  }
  const total = selected.reduce((s, j) => s + cash[j], 0)
  const caption = final
    ? selected.map((k) => cash[k]).join(' + ') + ' = ' + total
    : i
      ? '拿 ' + cash[cur] + ' 得 ' + ((dp[cur - 2] ?? 0) + cash[cur]) + '　跳过得 ' + (dp[cur - 1] ?? 0)
      : '相邻两间只能选一间'
  return (
    <Plot label={sentences(describe('房屋金额', cash), caption, '最高收益 ' + total)} height={202}>
      {cash.map((amt, k) => {
        const take = selected.includes(k),
          future = !final && k >= i
        return (
          <g key={k} transform={`translate(${x(k)} 0)`}>
            <path d="M-29 56L0 32L29 56" stroke={take ? blue : future ? ghost : ink} strokeWidth="3.3" />
            <rect x="-31" y="61" width="62" height="60" rx="10" fill={blue} opacity={take ? 1 : 0} />
            <Text x={0} y={102} size={34} weight={572} color={take ? inverse : future && i ? dim : ink}>
              {amt}
            </Text>
          </g>
        )
      })}
      <path
        d="M-7 139L0 131L7 139Z"
        className="glide"
        fill={blue}
        style={{ transform: 'translateX(' + x(cur ?? 0) + 'px)', opacity: cur == null ? 0 : 1 }}
      />
      <Readout text={caption} y={179} size={21} />
    </Plot>
  )
}

function Increasing({ frame }) {
  const {
    cells: a,
    hot: [from, to],
    done,
  } = frame.rows[0]
  const lengths = frame.rows[1].cells,
    final = done.length > 0,
    line = final ? [...done] : []
  const x = spread(a.length, 91, 374),
    lo = Math.min(...a),
    hi = Math.max(...a)
  const y = (j) => (hi === lo ? 78 : 117 - (81 * (a[j] - lo)) / (hi - lo))
  // Anchor reconstruction to the current endpoint. Two equal values need not
  // represent the same input index.
  if (to != null) {
    let k = to
    for (const val of [...frame.rows[2].cells].reverse()) {
      while (k >= 0 && a[k] !== val) k--
      if (k >= 0) line.unshift(k--)
    }
  }
  const invalid = to != null && a[from] >= a[to]
  const compare = to != null && from !== line.at(-2)
  const lenAt = final ? done.at(-1) : to
  const caption = final
    ? '最长长度 ' + line.length
    : to == null
      ? '从左向右严格递增'
      : a[from] + (invalid ? ' ≥ ' : ' < ') + a[to]
  return (
    <Plot label={sentences('递增子序列', caption, describe('各位置结尾长度', lengths))} height={226}>
      {compare && (
        <g>
          <path d={pathOf([from, to], x, y)} stroke={dim} strokeDasharray="5 5" strokeWidth="2.1" />
          {invalid && (
            <g transform={`translate(${x(from + 0.5)} ${y(from) + ((y(to) - y(from)) * 0.5) / (to - from)})`}>
              <circle r="10" fill={paper} />
              <path d="M-5 -5L5 5M5 -5L-5 5" stroke={ink} strokeWidth="2.6" />
            </g>
          )}
        </g>
      )}
      {line.slice(1).map((j, k) => (
        <path
          key={line[k] + '-' + j}
          className="trace-edge"
          pathLength="1"
          d={pathOf([line[k], j], x, y)}
          stroke={blue}
          strokeWidth="3.5"
        />
      ))}
      <Text x={17} y={169} color={dim} anchor="start" size={16}>
        下标
      </Text>
      <Text x={17} y={208} color={dim} anchor="start" size={16}>
        长度
      </Text>
      {a.map((v, j) => {
        const chosen = line.includes(j),
          current = j === lenAt
        return (
          <g key={j}>
            <circle
              cx={x(j)}
              cy={y(j)}
              r="21"
              fill={chosen ? blue : paper}
              stroke={chosen ? blue : j === from ? ink : ghost}
              strokeWidth="1.8"
            />
            <Text x={x(j)} y={y(j) + 8} size={24} color={chosen ? inverse : ink} weight={590}>
              {v}
            </Text>
            <Text x={x(j)} y={169} size={17} color={current || j === from ? blue : dim}>
              {j}
            </Text>
            <Text x={x(j)} y={208} size={23} weight={current ? 690 : 530} color={current ? blue : ink}>
              {lengths[j]}
            </Text>
          </g>
        )
      })}
    </Plot>
  )
}

function Jumps({ i, frame, frames }) {
  const count = frame.rows[0].cells.length
  const reach = frame.rows[0].done.at(-1),
    at = frame.rows[1].hot[0],
    final = at == null
  const power = (final ? frames[0] : frame).rows[1].cells
  const pass = reach === count - 1,
    blocked = at > reach,
    x = spread(count, 90, 376)
  const limit = frame.rows[2]?.cells[0] ?? reach
  const arcs = []
  if (final) {
    // Recover one legal path to the last reachable position. A first jump
    // needn't use up its full allowance.
    for (let j = reach; j > 0; ) {
      const from = power.findIndex((value, k) => k < j && k + value >= j)
      if (from < 0) break
      arcs.unshift([from, j])
      j = from
    }
  } else if (i && !blocked) {
    for (let j = at + 1; j <= Math.min(at + power[at], count - 1); j++) arcs.push([at, j])
  }
  const message = final
    ? pass
      ? '到达终点'
      : '只能到下标 ' + reach
    : blocked
      ? '下标 ' + at + ' 不可达'
      : limit >= count
        ? '最远 ' + limit + '，已越过终点 ' + (count - 1)
        : i
          ? '最远能到下标 ' + limit
          : '从下标 0 出发'
  return (
    <Plot label={sentences(message, describe('跳力', power))} height={226}>
      {arcs.map(([a, b], j) => {
        const m = (x(a) + x(b)) / 2,
          h = 23 + 15 * (b - a - 1),
          active = final || j === arcs.length - 1
        return (
          <path
            key={a + '-' + b}
            d={`M${x(a)} 75Q${m} ${75 - 2 * h} ${x(b)} 75`}
            className={active ? 'trace-edge' : undefined}
            pathLength={active ? 1 : undefined}
            stroke={active ? blue : ghost}
            strokeWidth={active ? 3 : 1.7}
            strokeDasharray={active ? undefined : '4 5'}
          />
        )
      })}
      <Text x={17} y={106} color={dim} size={16} anchor="start">
        跳力
      </Text>
      <Text x={17} y={155} color={dim} size={16} anchor="start">
        下标
      </Text>
      <rect
        className="reach"
        x={x(0) - 25}
        y={130}
        width={x(reach) - x(0) + 50}
        height="36"
        rx="8"
        fill="var(--tint)"
      />
      {seq(count, (k) => {
        const active = k === at || (final && arcs.some((pair) => pair.includes(k)))
        const picked = active && k <= reach
        return (
          <g key={k}>
            <rect
              x={x(k) - 23}
              y="76"
              width="46"
              height="44"
              rx="9"
              fill={picked ? blue : 'none'}
              stroke={active && blocked ? dim : 'none'}
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <Text
              x={x(k)}
              y={107}
              size={26}
              color={picked ? inverse : k > reach && i ? dim : ink}
              weight={590}
            >
              {power[k]}
            </Text>
            <Text x={x(k)} y={155} size={19} color={k <= reach ? blue : dim} weight={k <= reach ? 640 : 490}>
              {k}
            </Text>
          </g>
        )
      })}
      <Readout text={message} size={20} />
    </Plot>
  )
}

const figures = {
  209: Rebounds,
  215: Prices,
  231: CircleCount,
  301: Houses,
  308: Increasing,
  324: Increasing,
  325: Jumps,
}
export function hasGraph(n) {
  return !!figures[n]
}
export default function Graph({ n, i, v, frame, frames }) {
  const Figure = figures[n]
  return Figure && frame?.rows ? <Figure i={i} v={v} frame={frame} frames={frames} /> : null
}
