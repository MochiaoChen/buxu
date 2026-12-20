/** @jsxImportSource ./localized */
import { describe } from './i18n'
import React from 'react'

// SVG presentation attributes resolve the same theme as the surrounding lesson.
const ink = 'var(--ink)',
  accent = 'var(--spot)',
  paper = 'var(--paper)'
const dim = 'var(--dim)'
const gridLine = 'var(--mutedLine, var(--dim))'
const X = (x) => 30 + 15 * x
const Y = (y) => 168 - 15 * y
const centers = [5, 15]
const conditions = ['y < x/2', 'x > 5', '两圆之外']
const ticks = [0, 5, 10, 15, 20]

// This deterministic lattice explains the predicate. The Monte Carlo estimates
// below come from the separate seeded Python run recorded in the lesson frames.
const lattice = Array.from({ length: 50 }, (_, k) => [2 * (k % 10) + 1, 9 - 2 * Math.floor(k / 10)])
function inside(x, y, step) {
  return (
    y < x / 2 && (step < 1 || x > 5) && (step < 2 || centers.every((cx) => (x - cx) ** 2 + (y - 5) ** 2 > 25))
  )
}

function Statistics({ frame }) {
  const [sizes, hits, areas] = frame?.rows || []
  if (!sizes || !hits) return null
  const labels = areas ? ['总点数', '命中数', '估计面积 / cm²'] : ['总点数', '估计面积 / cm²']
  const values = [sizes, hits, areas].filter(Boolean).map((r) => r.cells.at(-1))
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-around',
        gap: 6,
        borderTop: '1px solid var(--line)',
        paddingTop: 9,
        marginTop: 10,
      }}
    >
      {values.map((value, j) => (
        <div key={j} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: dim }}>{labels[j]}</div>
          <strong
            style={{
              fontSize: 15,
              fontVariantNumeric: 'tabular-nums',
              color: j === values.length - 1 ? accent : ink,
            }}
          >
            {value}
          </strong>
        </div>
      ))}
    </div>
  )
}

export default function Geometry({ n, i = -1, v = 0, frame }) {
  if (Number(n) !== 501) return null
  const step = i < 0 ? 2 : Math.min(2, i)
  const grid = i >= 0 && i < 3
  const left = step === 0 ? 0 : 5
  const desc = describe(
    '20 厘米宽、10 厘米高的矩形。两圆圆心为 (5,5) 和 (15,5)，半径均为 5。阴影满足',
    conditions.slice(0, step + 1),
  )
  return (
    <figure
      style={{
        margin: i < 0 ? '16px 0' : 0,
        padding: i < 0 ? '12px 10px' : '10px 0',
        color: ink,
        background: paper,
        borderRadius: i < 0 ? 8 : 0,
        lineHeight: 1.45,
      }}
    >
      <svg
        viewBox="0 0 358 196"
        role="img"
        aria-label={desc}
        style={{
          display: 'block',
          height: 'auto',
          width: '100%',
          maxWidth: 510,
          margin: '0 auto',
          strokeWidth: 1,
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>{desc}</title>
        <rect x={X(0)} y={Y(10)} width="300" height="150" fill={paper} />
        {/* Each retained half-plane is a polygon. Opaque disks remove their
          exact interiors before drawing the axes and the demonstration grid. */}
        <path
          d={`M ${X(left)} ${Y(0)} V ${Y(left / 2)} L ${X(20)} ${Y(10)} V ${Y(0)} Z`}
          fill={accent}
          opacity={grid ? 0.16 : 0.36}
        />
        {step === 2 && centers.map((x) => <circle key={x} cx={X(x)} cy={Y(5)} r="75" fill={paper} />)}
        {grid && (
          <g stroke={gridLine} strokeWidth=".85" opacity=".3">
            {[2, 4, 6, 8, 10, 12, 14, 16, 18].map((x) => (
              <line key={x} x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(10)} />
            ))}
            {[2, 4, 6, 8].map((y) => (
              <line key={y} y1={Y(y)} y2={Y(y)} x1={X(0)} x2={X(20)} />
            ))}
          </g>
        )}
        <g fill="none">
          <line
            x1={X(5)}
            y1={Y(10)}
            x2={X(5)}
            y2={Y(0)}
            stroke={step === 1 ? accent : ink}
            strokeWidth={step === 1 ? 1.9 : 1.2}
            strokeDasharray="4 3"
            opacity={step === 0 ? 0.5 : 1}
          />
          <line
            x1={X(0)}
            y1={Y(0)}
            x2={X(20)}
            y2={Y(10)}
            stroke={step === 0 ? accent : ink}
            strokeWidth={step === 0 ? 1.9 : 1.35}
          />
          {centers.map((x) => (
            <circle
              key={x}
              cx={X(x)}
              cy={Y(5)}
              r="75"
              stroke={step === 2 ? ink : dim}
              strokeWidth={step === 2 ? 1.45 : 1.1}
              strokeDasharray={step === 2 ? undefined : '3 3'}
            />
          ))}
          <rect x={X(0)} y={Y(10)} width="300" height="150" stroke={ink} strokeWidth="1.45" />
        </g>
        {!grid &&
          centers.map((x) => (
            <path key={x} stroke={ink} strokeWidth="1.1" d={`M ${X(x) - 3} ${Y(5)} h 6 m -3 -3 v 6`} />
          ))}
        {grid &&
          lattice.map(([x, y]) => {
            const keep = inside(x, y, step)
            return (
              <circle
                key={x + '-' + y}
                cx={X(x)}
                cy={Y(y)}
                r={keep ? 3.5 : 2}
                fill={keep ? accent : paper}
                stroke={keep ? paper : dim}
                strokeWidth={keep ? 1.3 : 1.05}
              />
            )
          })}
        <g fill={ink} textAnchor="middle" fontSize="14" fontWeight="500" fontFamily="Inter, sans-serif">
          {ticks.map((x) => (
            <g key={x}>
              <line x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(0) + 4} stroke={ink} />
              <text x={X(x)} y="186">
                {x}
              </text>
            </g>
          ))}
          {[5, 10].map((y) => (
            <g key={y}>
              <line x1={X(0) - 4} x2={X(0)} y1={Y(y)} y2={Y(y)} stroke={ink} />
              <text x="21" textAnchor="end" y={Y(y) + 4}>
                {y}
              </text>
            </g>
          ))}
          <g fontFamily="Inter,sans-serif" fontSize="15">
            <text x="344" y="172">
              x
            </text>
            <text x="30" y="11">
              y
            </text>
          </g>
        </g>
      </svg>
      <figcaption style={{ fontSize: 13, textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '5px 14px', flexWrap: 'wrap' }}>
          {conditions.map((rule, j) => (
            <span
              key={rule}
              style={{
                color: j > step ? dim : j === step ? accent : ink,
                fontWeight: j === step ? 650 : 450,
                borderBottom: j === step ? '2px solid ' + accent : '2px solid transparent',
              }}
            >
              {rule}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 5, color: dim }}>
          {grid
            ? '实点满足当前条件，网格仅作示意'
            : i < 0
              ? '着色部分为目标区域，坐标单位为厘米'
              : `样例 ${v ? 'B' : 'A'} · 固定随机种子 2026`}
        </div>
        {i >= 0 && <div style={{ minHeight: 56 }}>{i >= 3 && <Statistics frame={frame} />}</div>}
      </figcaption>
    </figure>
  )
}
