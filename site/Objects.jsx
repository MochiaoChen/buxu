/** @jsxImportSource ./localized */
import { chartLabel } from './i18n'
import React from 'react'

export const objectIds = [502, 515]

const ink = 'var(--ink)',
  blue = 'var(--spot)',
  onBlue = 'var(--onspot)'
const dim = 'var(--dim)',
  paper = 'var(--paper)'
const soft = 'color-mix(in srgb, var(--ink) 10%, var(--paper))'
const line = 'color-mix(in srgb, var(--ink) 23%, var(--paper))'
const sign = (n) => String(n).replace('-', '−')
const place = (x, y) => 'translate(' + x + ' ' + y + ')'

const styles = `
.obj-stage .approach {animation:obj-hit .48s ease-in both}
.obj-stage .wreck {animation:obj-crack .72s ease-out both}
.obj-stage .fracture {animation:obj-split .72s both}
.obj-stage .key-out {opacity:0;animation:obj-out .52s cubic-bezier(.4,0,.65,.4) both}
.obj-stage .key-in {animation:obj-in .62s cubic-bezier(.15,.66,.25,1) both}
.obj-stage .peg-space {animation:obj-blank .55s ease-out both}
@keyframes obj-hit {from {transform:translateX(var(--travel))} to {transform:translateX(0)}}
@keyframes obj-crack {0%,66% {transform:scale(1);opacity:1} 78% {transform:scale(1.08);opacity:.85} 100% {transform:scale(.92);opacity:.45}}
@keyframes obj-split {0%,65% {opacity:0} 100% {opacity:1}}
@keyframes obj-out {0% {transform:none;opacity:1} 25% {transform:translateY(-11px);opacity:1} 100% {transform:translateY(60px);opacity:0}}
@keyframes obj-in {0% {transform:translateY(58px);opacity:0} 68% {transform:translateY(-10px);opacity:1} to {transform:none}}
@keyframes obj-blank {0%,60%{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.obj-stage * {animation:none!important}}
`

// Keep each rock's original index. A left-moving survivor resumes from
// the previous point of contact, even when seeking directly to a later frame.
function encounter(frames, i) {
  const input = frames[0].rows[0].cells
  const radius = input.map((n) => 11 + 2.95 * Math.abs(n))
  const x = input.map((_, j) => 210 + ((j - (input.length - 1) / 2) * 414) / input.length)
  const stack = []
  const gone = new Set()
  let pair, current, shift
  for (const frame of frames.slice(0, i + 1)) {
    const [source, kept, incoming] = frame.rows
    current = source.hot[0]
    pair = null
    if (!kept) break
    if (!incoming) {
      stack.push(current)
      continue
    }
    const top = stack.at(-1)
    pair = [top, current]
    shift = (x[current] - x[top] - radius[top] - radius[current]) / 2
    x[top] += shift
    x[current] -= shift
    if (kept.cells.filter((v) => v !== '∅').length < stack.length) gone.add(stack.pop())
    if (incoming.cells[0] === '∅') gone.add(current)
  }
  return { input, radius, x, gone, pair, current, shift, stack }
}

function Rock({ n, r, active, broken }) {
  const left = n < 0
  const fill = active ? blue : soft
  const color = active ? onBlue : ink
  return (
    <>
      <path
        d="M-15 0H15M9 -6L15 0L9 6"
        stroke={active ? blue : dim}
        strokeWidth={2.6}
        transform={left ? 'translate(0 -59) scale(-1 1)' : 'translate(0 -59)'}
      />
      <g className={broken ? 'wreck' : undefined} style={broken ? { opacity: 0.45 } : undefined}>
        <g transform={'scale(' + r / 40 + ')'}>
          <path
            d="M-38 -10Q-39 -20 -29 -28L-16 -37Q-10 -41 0 -38L18 -36Q25 -35 30 -25L38 -9Q42 -2 38 8L30 26Q26 33 15 35L-3 40Q-11 41 -19 35L-32 24Q-39 18 -39 9Z"
            fill={fill}
            stroke={active ? blue : line}
            strokeWidth="1.25"
          />
          <g fill={ink} opacity=".12">
            <circle cx="-13" cy="-23" r="6" />
            <circle cx="17" cy="20" r="5" />
            <circle cx="-17" cy="20" r="3" />
          </g>
          {broken && (
            <path
              className="fracture"
              d="M13 -39L2 -20L13 -15L5 -3L14 5L2 20L9 24L0 40"
              stroke={paper}
              strokeWidth="8"
            />
          )}
        </g>
      </g>
      <text y=".35em" fontWeight={600} fontSize={Math.min(26, r * 1.18)} fill={broken ? ink : color}>
        {sign(n)}
      </text>
    </>
  )
}

function Asteroids({ frame, frames, i }) {
  const { input, radius, x, gone, pair, current, shift, stack } = encounter(frames, i)
  const result = i === frames.length - 1
  const saved = (result ? frame.rows[0] : frame.rows[1]).cells.filter((n) => n !== '∅')
  return (
    <>
      {input.map((n, j) => {
        const hit = pair?.includes(j)
        const broken = gone.has(j)
        if (broken && !hit) return null
        const center = result ? 210 + (stack.indexOf(j) - (saved.length - 1) / 2) * 104 : x[j]
        const travel = hit ? (j === current ? shift : -shift) : 0
        return (
          <g key={j} transform={place(center, result ? 112 : 91)}>
            <g
              key={hit ? i : 'still'}
              className={hit ? 'approach' : undefined}
              style={{ '--travel': travel + 'px' }}
            >
              <Rock {...{ n, broken }} r={radius[j]} active={result || hit || j === current} />
            </g>
          </g>
        )
      })}
      {!result && (
        <text x="210" y="183" fontSize="21" fontWeight={540} fill={ink}>
          <tspan fill={dim}>幸存栈　</tspan>
          {'[' + saved.map(sign).join(', ') + ']'}
        </text>
      )}
    </>
  )
}

function Key({ number, mode, color }) {
  return (
    <g className={mode}>
      <path fill={color} d="M-6 21H6V34H16Q18 34 18 36V41H6V49H13V56H6V61Q6 64 3 64H-3Q-6 64 -6 61Z" />
      <path
        fill={color}
        fillRule="evenodd"
        d="M-25 0A25 25 0 1 1 25 0A25 25 0 1 1 -25 0M-6 -14A6 6 0 1 1 6 -14A6 6 0 1 1 -6 -14"
      />
      <text y="12" fill={color === blue ? onBlue : paper} fontSize="23" fontWeight={620}>
        {number}
      </text>
    </g>
  )
}

function Rack({ frame, frames, i }) {
  const { cells: hooks, hot } = frame.rows.at(-1)
  const previous = frames[Math.max(i - 1, 0)].rows.at(-1).cells
  const active = hot[0]
  const last = i === frames.length - 1
  const step = frame.rows[0].hot[0]
  const events = frames[0].rows[1].cells
  const times = frames[0].rows[0].cells
  const x = (j) => 210 + (j - (hooks.length - 1) / 2) * 77
  return (
    <g transform={place(0, last ? 36 : 0)}>
      <path d="M20 50H400" stroke={line} strokeWidth={4} />
      {hooks.map((key, j) => {
        const empty = key === '空'
        const focus = j === active
        const moved = last && key !== j + 1
        return (
          <g key={j} transform={place(x(j), 64)}>
            <text y="-37" fill={focus ? blue : dim} fontSize={18} fontWeight={540}>
              {j + 1}
            </text>
            {empty && (
              <text
                y="27"
                fontSize="18"
                fill={focus ? blue : dim}
                className={focus ? 'peg-space' : undefined}
              >
                空
              </text>
            )}
            {(!empty || focus) && (
              <Key
                key={focus ? i : 'still'}
                number={empty ? previous[j] : key}
                mode={focus ? (empty ? 'key-out' : 'key-in') : undefined}
                color={focus || moved ? blue : ink}
              />
            )}
            <circle cy="-14" r="4.6" fill={focus ? blue : dim} stroke={paper} strokeWidth={1.6} />
          </g>
        )
      })}
      {!last && (
        <g fontSize={16} fill={dim}>
          <text x={37} y={167}>
            时刻
          </text>
          <text x={37} y={192}>
            事件
          </text>
        </g>
      )}
      {!last &&
        events.map((event, j) => {
          const current = j === step
          const span = 340 / events.length
          const center = 238 + (j - (events.length - 1) / 2) * span
          return (
            <g key={j} transform={place(center, 0)}>
              <text y="167" fontSize={16} fill={current ? blue : dim}>
                {times[j]}
              </text>
              <text
                y="192"
                fontSize={20}
                fontWeight={current ? 650 : 520}
                fill={current ? blue : j < step ? dim : ink}
              >
                {event}
              </text>
            </g>
          )
        })}
    </g>
  )
}

export default function Objects({ p, i, v, frame, frames }) {
  const n = Number(p.n)
  if (!objectIds.includes(n) || !frame || !frames?.length) return null
  const View = n === 502 ? Asteroids : Rack
  const title = chartLabel(frame)
  return (
    <svg
      className="obj-stage"
      viewBox="0 0 420 214"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      textAnchor="middle"
      role="img"
      aria-label={title}
      style={{ display: 'block', width: '100%', maxWidth: 600 }}
    >
      <title>{title}</title>
      <style>{styles}</style>
      <View key={n + '-' + v} {...{ frame, frames, i }} />
    </svg>
  )
}
