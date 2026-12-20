/** @jsxImportSource ./localized */
import { chartLabel } from './i18n'
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'

export const treeIds = [403, 404, 411, 414, 418, 424, 510, 513]

const ink = 'var(--ink)'
const blue = 'var(--spot)'
const dim = 'var(--dim)'
const paper = 'var(--paper)'
const seq = (n) => Array.from({ length: n }, (_, j) => j)
const read = (f, name) => f?.rows.find((r) => r.label === name)
const cells = (f, name) => (read(f, name)?.cells || []).filter((x) => x !== '∅').map(String)
const pathText = (n, parts) => parts.join({ 403: '+', 510: '·', 513: '.' }[n] || '')

// A lesson can pause on a choice, on the return from that choice, or on a
// whole group of siblings. Keep the distinction between visiting and saving.
function snapshot(n, f) {
  let path = [],
    save = false,
    rejected = false
  const row = (name) => cells(f, name)
  if (n === 424) {
    const group = row('本支结果').map((s) => [...s])
    return { paths: group, save: true, path: group.length ? [group[0][0]] : [] }
  }
  if (n === 418 || n === 411) {
    path = row('路径')
    save = path.length && row('已收集').includes(path.join(''))
  } else if (n === 414) {
    save = !!read(f, '路径')
    path = row(save ? '路径' : '前缀')
  } else if (n === 403) {
    path = row('已选')
    save = f.line === 7
  } else if (n === 404) {
    path = row('当前串')
    save = !row('可接').length
  } else if (n === 510) {
    save = !!read(f, '分段')
    const part = row('两端')
    path = save ? row('分段') : [...row('已切'), part.join('')]
    rejected = !save && part.join('') !== [...part].reverse().join('')
  } else if (n === 513) {
    save = !!read(f, '四段')
    if (save) path = row('四段')
    else if (read(f, '之前各段')) {
      const text = row('输入')
      const part = read(f, '输入')
        .hot.map((j) => text[j])
        .join('')
      path = [...row('之前各段'), part]
      rejected = /^0./.test(part) || Number(part) > 255
    }
  }
  return { path, paths: [path], save, rejected }
}

// Build a prefix tree from the lesson's actual visits. Every node gets one
// permanent coordinate per sample, so reversing the slider cannot move a fork.
function compile(n, frames) {
  const nodes = []
  function make(parent, label, first) {
    const node = {
      index: nodes.length,
      parent,
      label,
      first,
      depth: parent ? parent.depth + 1 : 0,
      children: new Map(),
      saved: Infinity,
      solved: Infinity,
      blocked: Infinity,
    }
    nodes.push(node)
    return node
  }
  const root = make(null, '∅', 0)
  const answers = []
  const states = frames.map((f, i) => {
    const final = i === frames.length - 1
    const state = final ? { path: [], paths: [] } : snapshot(n, f)
    const active = new Set(),
      heads = new Set()
    for (const path of state.paths) {
      let node = root
      for (const token of path) {
        if (!node.children.has(token)) node.children.set(token, make(node, token, i))
        node = node.children.get(token)
        active.add(node.index)
      }
      if (state.save && node.saved === Infinity) {
        node.saved = i
        answers.push({ at: i, value: pathText(n, path) })
        for (let a = node; a; a = a.parent) a.solved = Math.min(a.solved, i)
      }
      if (state.rejected) node.blocked = i
      heads.add(node.index)
    }
    if (!heads.size && !final) heads.add(0)
    return { ...state, active, heads, final }
  })
  const depth = Math.max(...nodes.map((d) => d.depth))
  const step = depth <= 2 ? 64 : depth === 3 ? 52 : depth === 4 ? 46 : 39
  const leaves = nodes.filter((d) => !d.children.size)
  const tight = leaves.length > 8
  const spacing = Math.min(115, 348 / Math.max(1, leaves.length - 1))
  leaves.forEach((d, j) => {
    d.x = 200 + (j - (leaves.length - 1) / 2) * spacing
    // A failed sum is established on the prune event, one step after selection.
    if (d.saved === Infinity) d.blocked = d.first + Number(n === 403)
  })
  for (const d of [...nodes].reverse()) {
    const kids = [...d.children.values()]
    if (kids.length) d.x = d.parent ? (kids[0].x + kids.at(-1).x) / 2 : 200
    d.y = 24 + d.depth * step
    d.radius = d.depth === 0 ? 12 : tight && !kids.length ? 11.5 : 13.5
  }
  // Long IP segments need more space than one-digit choices. Preserve sibling
  // order while redistributing each wide layer within the drawing bounds.
  for (let level = 1; level <= depth; level++) {
    const row = nodes.filter((d) => d.depth === level)
    for (const d of row) d.rx = Math.max(d.radius, 5 + 4.4 * d.label.length)
    let min = 10
    for (const d of row) {
      d.x = Math.max(d.x, min + d.rx)
      min = d.x + d.rx + 6
    }
    let max = 390
    for (const d of [...row].reverse()) {
      d.x = Math.min(d.x, max - d.rx)
      max = d.x - d.rx - 6
    }
  }
  root.rx = root.radius
  const height = 48 + step * depth
  return { nodes, states, answers, depth, height, step }
}

function curve(node) {
  const { x, y, parent: a } = node,
    mid = (y + a.y) / 2
  return 'M' + a.x + ' ' + a.y + ' C' + a.x + ' ' + mid + ' ' + x + ' ' + mid + ' ' + x + ' ' + y
}

// Preserve the common prefix. When a sibling is selected, first retract toward
// its lowest common ancestor and only then extend toward the new choice.
function useSweep(scene, index) {
  const stage = useRef(null),
    history = useRef(null)
  useLayoutEffect(() => {
    const previous = history.current
    history.current = { scene, index }
    const svg = stage.current
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = previous?.scene === scene ? scene.states[previous.index].active : new Set()
    const to = scene.states[index].active
    const back = [...from].filter((key) => !to.has(key)).reverse()
    const down = [...to].filter((key) => !from.has(key))
    const moving = [...back, ...down]
    const length = moving.length
    const duration = Math.min(790, 340 + 105 * (length - 1))
    const ms = duration / Math.max(1, length)
    const lines = svg.querySelectorAll('[data-sweep]')
    const tasks = moving.map((key, order) => {
      const g = lines[key - 1]
      const path = g.firstElementChild
      const point = g.lastElementChild
      const reverse = order < back.length
      const wait = order * ms
      const distance = path.getTotalLength()
      return { path, point, reverse, wait, distance }
    })
    const start = performance.now()
    let raf
    function draw(time) {
      const t = Math.max(0, time - start)
      for (const { path, point, reverse, wait, distance } of tasks) {
        const u = Math.max(0, Math.min(1, (t - wait) / ms))
        const smooth = u * u * (3 - 2 * u)
        const fraction = reverse ? 1 - smooth : smooth
        path.setAttribute('stroke-dashoffset', 1 - fraction)
        point.setAttribute('opacity', u > 0 && u < 1 ? 1 : 0)
        if (u > 0 && u < 1) {
          const pos = path.getPointAtLength(distance * fraction)
          point.setAttribute('transform', 'translate(' + pos.x + ' ' + pos.y + ')')
        }
      }
      if (t < duration) raf = requestAnimationFrame(draw)
    }
    if (length) draw(start)
    return () => {
      cancelAnimationFrame(raf)
      // React may keep an unchanged edge across two fast scrubs.
      for (const { path, point, reverse } of tasks) {
        path.setAttribute('stroke-dashoffset', reverse ? 1 : 0)
        point.setAttribute('opacity', 0)
      }
    }
  }, [scene, index])
  return stage
}

const styles = `
.bx-tree { width:100%; max-width:570px; margin:auto; color:var(--ink); container-type:inline-size; font-variant-numeric:tabular-nums }
.bx-tree .bt-top { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:5px 5% 0; min-height:45px; color:var(--dim); font-size:clamp(13px,3.8cqi,16px) }
.bx-tree .bt-top button { color:var(--spot); min-height:44px; flex:none; font-weight:520 }
.bx-tree .bt-stage { display:grid; place-items:center; min-height:clamp(190px,48cqi,264px); padding:4px 4% 14px }
.bx-tree .bt-focus { display:grid; text-align:center; justify-items:center; gap:clamp(14px,5cqi,28px); width:100%; font-size:clamp(15px,4.8cqi,21px) }
.bx-tree .bt-sub { font-size:clamp(14px,4.4cqi,19px); color:var(--dim) }
.bx-tree .bt-phrase { font-size:clamp(22px,10cqi,51px); letter-spacing:-.02em; font-weight:550; line-height:1.2; overflow-wrap:anywhere; white-space:pre-wrap }
.bx-tree .bt-new { color:var(--spot) }
.bx-tree .bt-empty { color:var(--mutedLine) }
.bx-tree .bt-cursor { border-bottom:2px solid var(--spot); color:var(--spot) }
.bx-tree .bt-grid { display:grid; gap:clamp(12px,4cqi,21px) 2%; width:100%; text-align:center; font-weight:550; line-height:1.35; overflow-wrap:anywhere }
.bx-tree svg { width:100%; display:block; overflow:visible }
.bx-tree .bt-piece { transform-origin:0 0; transform-box:view-box; transition:transform .52s cubic-bezier(.2,.7,.22,1),fill .3s }
.bx-tree .bt-in { animation:bt-in .32s ease-out both }
@keyframes bt-in { from {opacity:0; transform: translateY(5px)} }
@media (prefers-reduced-motion: reduce) { .bx-tree .bt-piece {transition:none} .bx-tree .bt-in {animation:none} }
`

// A number has one persistent identity. Picking it moves it down from its
// original position, and undoing the pick puts it back in precisely that slot.
function Positions({ scene, state, frame, n, frames }) {
  const permutation = n === 418
  const name = permutation ? '候选' : '剩余可选'
  const values = cells(frames[0], name)
  const available = read(frame, name)?.hot || []
  const { path } = state
  const x = (j, total) => 200 + (j - (total - 1) / 2) * Math.min(111, 339 / total)
  const count = scene.depth
  return (
    <svg viewBox="0 0 400 203" role="img" aria-label={chartLabel(frame)}>
      {seq(count).map((j) => (
        <path
          key={j}
          d={'M' + (x(j, count) - 38) + ' 179h76'}
          stroke={path[j] ? ink : 'var(--line)'}
          strokeWidth="2.4"
        />
      ))}
      {values.map((val, j) => {
        const position = path.indexOf(val)
        const picked = position >= 0
        const allowed = permutation ? !picked : available.includes(j)
        const transform = picked
          ? 'translate(' + x(position, count) + 'px,125px)'
          : 'translate(' + x(j, values.length) + 'px,34px) scale(.39)'
        return (
          <g
            key={val}
            style={{ transform, opacity: picked || allowed ? 1 : 0 }}
            className="bt-piece"
            fill={picked ? ink : blue}
            aria-hidden="true"
          >
            <text textAnchor="middle" fontSize="86" fontWeight={550} y=".35em">
              {val}
            </text>
          </g>
        )
      })}
      {!path.length && (
        <text x="200" y="132" textAnchor="middle" fontSize="18" fill={dim}>
          还没选
        </text>
      )}
    </svg>
  )
}

function Choices({ n, frame, frames, scene, state }) {
  if (n === 418 || n === 411) return <Positions {...{ scene, state, frame, n, frames }} />
  const { path, save, rejected } = state
  const row = (name) => cells(frame, name)
  const input = (name) => cells(frames[0], name)
  const line = (items, at) =>
    items.map((x, j) => (
      <span key={j} className={j === at ? 'bt-cursor' : ''}>
        {x}
      </span>
    ))
  let above, main, below
  if (n === 403) {
    const target = Number(cells(frames[1], '已选')[0]) + Number(cells(frames[1], '余量')[0])
    const left = row('余量')[0] ?? target
    const at = read(frame, '候选')?.hot[0]
    const options = input('候选')
    above = (
      <>
        可重复选　
        {line(
          options.map((x) => ' ' + x + ' '),
          at,
        )}
      </>
    )
    main = (
      <>
        {path.map((value, j) => (
          <span key={j}>
            {j ? ' + ' : ''}
            {value}
          </span>
        ))}
        {path.length && +left !== 0 ? ' + ' : ''}
        <span className="bt-new">{+left === 0 ? '' : '?'}</span>
        {' = ' + target}
      </>
    )
    below = frame.line === 11 ? options[at] + ' > ' + left + '，后面都太大了' : '还差 ' + left
  } else if (n === 404) {
    const next = row('可接')
    above = '未闭合 ' + row('未闭合')[0] + ' 个'
    main = seq(scene.depth).map((j) => (
      <span key={j} className={j === path.length - 1 ? 'bt-new' : path[j] ? '' : 'bt-empty'}>
        {path[j] || '·'}
      </span>
    ))
    below = next.length ? '可以接 ' + next.join(' 或 ') : '括号全部配对'
  } else if (n === 414) {
    const source = input('输入')
    above = <span>输入　{line(source, read(frame, '输入')?.hot[0])}</span>
    main = source.map((_, j) => (
      <span key={j} className={path[j] ? '' : 'bt-empty'}>
        {path[j] || '·'}
      </span>
    ))
    const options = row('选择')
    below = save
      ? '完整字符串'
      : options.length > 1
        ? '可以接 ' + options.join(' 或 ')
        : '保留数字 ' + options[0]
  } else if (n === 424) {
    const first = input('第一层'),
      second = input('第二层')
    above = '按键 ' + input('按键').join('、')
    main = path.length ? (
      <span style={{ fontSize: '0.8em' }}>
        {second.map((x, j) => (
          <span key={j}>
            {j ? ' ' : ''}
            <span className="bt-new">{path[0]}</span>
            {x}
          </span>
        ))}
      </span>
    ) : (
      first.join(' ') + ' × ' + second.join(' ')
    )
    below = path.length ? '同一个开头，换不同的结尾' : first.length + ' × ' + second.length + ' 种组合'
  } else {
    const ip = n === 513
    const source = input(ip ? '输入' : '原串')
    const tail = source.slice(path.join('').length).join('')
    above = '输入　' + source.join('')
    main = (
      <span style={{ fontSize: ip ? '0.84em' : '1em' }}>
        {seq(ip ? 4 : path.length).map((j) => (
          <span key={j}>
            {j > 0 && (ip ? '.' : ' · ')}
            <span className={!path[j] ? 'bt-empty' : j === path.length - 1 ? 'bt-new' : ''}>
              {path[j] || '_'}
            </span>
          </span>
        ))}
      </span>
    )
    below = rejected
      ? ip
        ? path.at(-1).startsWith('0')
          ? '多位数不能以 0 开头'
          : '这一段超过 255'
        : '两端不同，不能这样切'
      : tail
        ? (ip && path.length === 4 ? '四段已满，还剩 ' : '还剩 ') + tail
        : ip && !save && path.length < 4
          ? '不够四段'
          : save
            ? '切分完成'
            : ip
              ? '四段已齐'
              : '两端相同'
  }
  return (
    <div className="bt-focus">
      <div className="bt-sub">{above}</div>
      <div className="bt-phrase" style={n === 404 || n === 414 ? { letterSpacing: '.12em' } : undefined}>
        {main}
      </div>
      <div className="bt-sub">{below}</div>
    </div>
  )
}

function Branches({ scene, i, state, frame }) {
  const ref = useSweep(scene, i)
  const { nodes, height } = scene
  const edges = nodes.slice(1)
  const { active, heads, final } = state
  const visible = (d) => d.first <= i || heads.has(d.parent?.index)
  return (
    <svg ref={ref} viewBox={'0 0 400 ' + height} role="img" aria-label={chartLabel(frame)}>
      {edges.filter(visible).map((d) => (
        <path
          key={d.index}
          d={curve(d)}
          fill="none"
          stroke={final && d.solved <= i ? blue : 'var(--mutedLine)'}
          strokeWidth="1.5"
          opacity={d.first <= i ? 1 : 0.4}
        />
      ))}
      {edges.map((d) => (
        <g key={d.index} data-sweep="" color={blue}>
          <path
            d={curve(d)}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset={active.has(d.index) ? 0 : 1}
          />
          <circle r="4" fill="currentColor" opacity="0" />
        </g>
      ))}
      {nodes.filter(visible).map((d) => {
        const focus = heads.has(d.index) || (final && d.saved <= i)
        const selected = active.has(d.index)
        const blocked = d.blocked <= i
        const { radius: r, rx } = d
        return (
          <g key={d.index} transform={'translate(' + d.x + ' ' + d.y + ')'}>
            <rect
              x={-rx}
              y={-r}
              width={rx * 2}
              height={2 * r}
              rx={r}
              fill={focus ? blue : paper}
              stroke={focus || selected ? blue : 'var(--line)'}
              strokeWidth={selected ? 2 : 1}
            />
            <text
              textAnchor="middle"
              y=".34em"
              fontSize={d.label.length > 1 ? 13 : 16}
              fill={focus ? 'var(--onspot)' : selected ? blue : d.first <= i ? ink : dim}
            >
              {d.label}
            </text>
            {blocked && (
              <path
                d={'M' + (-rx + 2) + ' ' + (r - 2) + 'l' + (rx * 2 - 4) + ' ' + (4 - 2 * r)}
                stroke={focus ? 'var(--onspot)' : dim}
                strokeWidth="1.6"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Results({ answers, n }) {
  const columns = n === 513 ? 1 : n === 424 ? answers.length / 3 : answers.length <= 4 || n === 404 ? 2 : 3
  return (
    <div
      className="bt-grid bt-in"
      style={{
        gridTemplateColumns: 'repeat(' + columns + ',minmax(0,1fr))',
        fontSize: n === 404 || n === 513 ? 'clamp(22px,7cqi,34px)' : 'clamp(22px,8.3cqi,44px)',
      }}
    >
      {answers.map(({ value }, j) => (
        <span key={j}>{value}</span>
      ))}
    </div>
  )
}

export default function Trees({ p, i, v, frame, frames }) {
  const n = p.n
  const scene = useMemo(() => compile(n, frames), [n, v, frames])
  const [showTree, setTree] = useState(false)
  const state = scene.states[i]
  const saved = scene.answers.filter((a) => a.at <= i)
  return (
    <div className="bx-tree">
      <style>{styles}</style>
      <div className="bt-top">
        <span>{state.final ? '全部结果' : saved.length ? '已收集 ' + saved.length + ' 组' : ''}</span>
        <button type="button" aria-pressed={showTree} onClick={() => setTree((v) => !v)}>
          {showTree ? '看当前步骤' : '看分支图'}
        </button>
      </div>
      <div className="bt-stage">
        {showTree ? (
          <Branches {...{ scene, i, state, frame }} />
        ) : state.final ? (
          <Results n={n} answers={saved} />
        ) : (
          <Choices {...{ n, i, frame, frames, scene, state }} />
        )}
      </div>
    </div>
  )
}
