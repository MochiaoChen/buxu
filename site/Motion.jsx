/** @jsxImportSource ./localized */
import { t, locale } from './i18n'
import Objects, { objectIds } from './Objects'
import Examples, { exampleIds } from './Examples'
import Stack, { stackIds } from './Stack'
import Matrix, { matrixIds } from './Matrix'
import Trees, { treeIds } from './Trees'
import React, { useRef, useLayoutEffect, useMemo } from 'react'
import Graph, { hasGraph } from './Graph'
import Windows, { windowIds } from './Windows'
import Waves, { waveIds } from './Waves'
import Geometry from './Geometry'

function Threshold({ frame, i, frames }) {
  const { cells: values, hot, done } = frame.rows[0]
  const x = (j) => 48 + (j * 320) / (values.length - 1)
  const y = (n) => 158 - n * 4.2
  const total = frame.rows.at(-1).cells[0]
  const j = hot[0],
    last = i === frames.length - 1
  const added = values[j] > 10
  const equation = last
    ? values.filter((n) => n > 10).join(' + ') + ' = '
    : added
      ? total - values[j] + ' + ' + values[j] + ' = '
      : '总和  '
  return (
    <svg
      role="img"
      aria-label={frame.title + '，当前总和 ' + total}
      viewBox="0 0 432 246"
      className="threshold"
    >
      <g textAnchor="middle" fontSize="18" fontWeight={560}>
        <path d="M15 158H400" stroke="var(--mutedLine)" />
        <path d={'M15 ' + y(10) + 'H397'} stroke="var(--dim)" strokeDasharray="4 4" strokeWidth="1.25" />
        {values.map((n, k) => {
          const chosen = done.includes(k)
          const current = k === j
          return (
            <g key={k}>
              <rect
                x={x(k) - 17}
                y={Math.min(y(n), 158)}
                width="34"
                height={Math.abs(n) * 4.2}
                rx="4"
                fill={current || chosen ? 'var(--spot)' : 'var(--line)'}
                opacity={current || last || !chosen ? 1 : 0.48}
                style={{ transition: 'fill .3s, opacity .3s' }}
              />
              <text
                x={x(k)}
                y={n < 0 ? y(n) + 19 : y(n) - 9}
                stroke="var(--panel)"
                strokeWidth="5"
                paintOrder="stroke"
                fill={current || chosen ? 'var(--spot)' : 'var(--ink)'}
              >
                {n}
              </text>
            </g>
          )
        })}
        <text x="414" y={y(10) + 5} fill="var(--dim)" fontSize="15">
          10
        </text>
        <text x="216" y="228" fill="var(--ink)" key={equation + total} fontSize="21" className="equation">
          {equation}
          <tspan fill="var(--spot)">{total}</tspan>
        </text>
      </g>
    </svg>
  )
}

const valueText = (x) => (x === ' ' ? '␣' : typeof x === 'number' ? String(x).replace('-', '−') : String(x))
const weight = (x, translate = true) =>
  Array.from(translate ? t(valueText(x)) : valueText(x)).reduce(
    (a, c) => a + (/[\u2e80-\uffff]/.test(c) ? 1 : /[.,:il]/.test(c) ? 0.34 : /[MWm−]/.test(c) ? 0.91 : 0.65),
    0,
  )

// Size related rows once per example. New digits should not move the unaffected columns.
function measure(frames, n) {
  const rows = frames.flatMap((f) => f.rows)
  const maxCells = Math.max(...rows.map((r) => r.cells.length))
  const maxRows = Math.max(...frames.map((f) => f.rows.length))
  const triangle = n === 214 || n === 412,
    pattern = triangle || n === 119
  const plain = pattern || maxRows === 1
  const labelLength = plain ? 0 : Math.max(...rows.map((r) => weight(r.label, false)))
  const sets = Array.from({ length: maxRows }, (_, i) => frames.map((f) => f.rows[i]).filter(Boolean))
  const spans = sets.map((rs) => Math.max(...rs.map((r) => r.cells.length)))
  const widths = sets.map((rs) => Math.max(1.35, ...rs.flatMap((r) => r.cells.map((x) => weight(x) + 0.45))))
  const labels = sets.map((rs) => rs.some((r) => Object.keys(r.marks || {}).length))
  return { maxRows, maxCells, plain, triangle, pattern, spans, widths, labels, labelLength }
}
function Tracks({ frame, frames, p, i }) {
  const root = useRef(),
    before = useRef(new Map())
  const { maxRows, maxCells, plain, triangle, pattern, spans, widths, labels, labelLength } = useMemo(
    () => measure(frames, p.n),
    [frames, p.n, locale],
  )
  useLayoutEffect(() => {
    const box = root.current,
      now = new Map()
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
    const moving = []
    for (const row of box.children) {
      const freq = new Map()
      for (const el of row.querySelectorAll('.cell')) {
        const key = el.dataset.val,
          num = freq.get(key) || 0
        freq.set(key, num + 1)
        const id = row.getAttribute('data-track') + '/' + key + '/' + num
        const center = el.getBoundingClientRect().left + el.offsetWidth / 2
        now.set(id, center)
        const delta = before.current.get(id) - center
        if (!reduce && Math.abs(delta) > 3)
          moving.push(
            el.firstChild.animate(
              [
                { transform: 'translate(' + delta + 'px,0)' },
                { transform: 'translate(' + delta / 2 + 'px,' + (delta > 0 ? '.44em' : '-.44em') + ')' },
                { transform: 'none' },
              ],
              { duration: 490, easing: 'cubic-bezier(.32,0,.2,1)' },
            ),
          )
      }
    }
    before.current = now
    const focus = box.querySelector('.hot')
    if (focus && box.scrollWidth > box.clientWidth + 2) {
      const r = focus.getBoundingClientRect(),
        b = box.getBoundingClientRect()
      if (r.right > b.right - 6 || r.left < b.left + 6)
        box.scrollLeft += r.left - b.left - (b.width - r.width) / 2
    }
    return () => moving.forEach((a) => a.cancel())
  }, [frame])
  const last = i === frames.length - 1
  const cap = [0, 65, 42, 34, 27, 22, 19][maxRows] || 19
  return (
    <div
      className={
        'rows motionRows' +
        (plain ? ' plain' : '') +
        (pattern ? ' pattern' : '') +
        (maxRows >= 4 ? ' tight' : '') +
        (p.n === 233 ? ' bonus' : '') +
        (p.n === 306 ? ' bitwise' : '')
      }
      style={{
        '--label-units': labelLength,
        '--slots': maxCells,
        '--max-type': cap + 'px',
        '--depth': maxRows,
        '--marks': labels.filter(Boolean).length,
      }}
    >
      <div className="lines" ref={root}>
        {frame.rows.map((r, j) => {
          const { cells, done = [], hot = [], marks = {} } = r
          const rowSlots = Math.max(
            cells.length,
            ...frames.flatMap((f) =>
              f.rows.filter((row) => row.label === r.label).map((row) => row.cells.length),
            ),
          )
          const count =
              (locale === 'en' || locale === 'ja') && rowSlots < spans[j] && (p.n === 135 || p.n === 326)
                ? rowSlots
                : cells.length === 1 &&
                    spans[j] > 1 &&
                    frames.every((f) => !f.rows.some((row) => row.label === r.label && row.cells.length > 1))
                  ? 1
                  : spans[j],
            scalar = count === 1
          const index = /^(下标|倒序|位置|编号|原下标)$/.test(r.label)
          const pad = triangle && p.n === 214 ? j + 1 : pattern ? maxCells : count
          const full = pattern ? pad : count
          const active = hot.length ? hot : last && done.length ? done : []
          const result = last && /答案|返回|结果|输出|最优/.test(r.label)
          const tightlyPacked = count >= 8
          const cols = count > 1 && widths[j] < 3
          const extent =
            count !== spans[j]
              ? Math.max(1.65, ...cells.map((x) => weight(x) + 0.55))
              : cols
                ? Math.max(...widths.filter((w, k) => spans[k] === count && w < 3))
                : widths[j]
          return (
            <div
              key={j}
              data-track={r.label}
              className={
                'track' +
                (labels[j] ? ' marked' : '') +
                (index ? ' axis' : '') +
                (scalar ? ' scalar' : '') +
                (tightlyPacked ? ' packed' : '')
              }
              style={{ '--count': full, '--num-width': Math.max(1.65, extent) }}
            >
              <span className="lab">{r.label}</span>
              <div
                className="digits"
                style={triangle ? { '--steps': p.n === 214 ? j + 1 : cells.length } : undefined}
              >
                {cells.map((x, k) => {
                  const on = active.includes(k)
                  const selected = on && !index && (!scalar || maxCells === 1)
                  const lit = on || result
                  const changed = i > 0 && frames[i - 1].rows[j]?.cells[k] !== x
                  return (
                    <span
                      key={k}
                      data-val={String(x)}
                      className={
                        'cell' +
                        (selected ? ' hot' : lit ? ' accentValue' : done.includes(k) ? ' done' : '') +
                        (x === '·' && !on ? ' placeholder' : '') +
                        (changed ? ' changed' : '')
                      }
                    >
                      <span key={String(x)}>{valueText(x)}</span>
                      {p.n !== 306 && marks[k] != null && (
                        <sub>
                          {p.n === 230 && locale === 'ja' && marks[k] === '跳过'
                            ? '除外'
                            : p.n === 321 && ['ja', 'en'].includes(locale)
                              ? t(marks[k]).replace(/^Group |^グループ/, 'G')
                              : marks[k]}
                        </sub>
                      )}
                    </span>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
export default function Motion(props) {
  const { p, i, v, frame } = props
  if (objectIds.includes(p.n)) return <Objects {...props} />
  if (exampleIds.includes(p.n)) return <Examples {...props} />
  if (stackIds.includes(p.n)) return <Stack {...props} />
  if (matrixIds.includes(p.n)) return <Matrix {...props} />
  if (p.n === 115) return <Threshold {...props} />
  if (treeIds.includes(p.n)) return <Trees {...props} />
  if (windowIds.includes(p.n)) return <Windows {...props} />
  if (waveIds.includes(p.n)) return <Waves {...props} />
  if (p.n === 501) return <Geometry n={501} i={i} v={v} frame={frame} />
  if (hasGraph(p.n)) return <Graph n={p.n} i={i} v={v} frame={frame} frames={props.frames} />
  return <Tracks key={v} {...props} />
}
