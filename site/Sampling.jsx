/** @jsxImportSource ./localized */
import React from 'react'
const x = (a) => 27 + a * 15,
  y = (b) => 174 - b * 15
export default function Sampling({ p, frame, i, frames }) {
  const { points, current, hits } = frame
  const circle = p.n === 702,
    focus = points[current],
    last = i === frames.length - 1
  const blue = 'var(--spot)',
    grey = 'var(--mutedLine)',
    ink = 'var(--ink)',
    gold = 'var(--dim)'
  return (
    <svg
      role="img"
      aria-label={hits.length + ' 个点落进阴影，目前看了 ' + (current + 1) + ' 个点'}
      viewBox="0 0 356 245"
    >
      <rect x={27} y={24} width={300} height={150} fill="none" stroke={grey} />
      {circle ? (
        <circle cx={x(5)} cy={y(5)} r="75" fill={blue} fillOpacity=".11" stroke={blue} />
      ) : (
        <path d="M27 174 L327 24 V174Z" fill={blue} fillOpacity=".12" stroke={blue} />
      )}
      <g fontSize={13} fontWeight="530" fill={ink} textAnchor="middle">
        <text x="27" y="193">
          0
        </text>
        <text x="327" y="193">
          20
        </text>
        <text x="12" y="30">
          10
        </text>
        <text x="192" y="16">
          {circle ? '半径 5，圆周也算' : 'y ＜ x / 2，线上不算'}
        </text>
        {focus && !last && (
          <path
            strokeDasharray="4 3"
            stroke={gold}
            strokeWidth="1.7"
            d={
              'M' +
              (circle ? x(5) : x(focus[0])) +
              ' ' +
              y(circle ? 5 : focus[0] / 2) +
              ' L' +
              x(focus[0]) +
              ' ' +
              y(focus[1])
            }
          />
        )}
        {points.map(([a, b], j) => (
          <g key={j} style={{ opacity: j > current ? 0.38 : 1, transition: 'opacity .3s' }}>
            <circle
              cx={x(a)}
              cy={y(b)}
              r={hits.includes(j) ? 5 : 4}
              fill={j > current ? grey : hits.includes(j) ? blue : gold}
            />
            {current === j && !last && (
              <circle cx={x(a)} cy={y(b)} r="10" fill="none" stroke={ink} strokeWidth="1.3" />
            )}
          </g>
        ))}
        <text x="177" y="225" fontSize="17">
          {circle && last
            ? '200 × ' +
              hits.length +
              ' / ' +
              points.length +
              ' ≈ ' +
              Number(((200 * hits.length) / points.length).toFixed(2))
            : '已看 ' + (current + 1) + ' / ' + points.length + '　命中 ' + hits.length}
        </text>
      </g>
    </svg>
  )
}
