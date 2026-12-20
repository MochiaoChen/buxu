/** @jsxImportSource ./localized */
import React from 'react'
import './examples.css'

export const exampleIds = [240, 241, 410, 632]

function Hand({ frame, frames, i }) {
  const [scores, odds, acc] = frame.rows
  const stop = frames.at(-1).rows[0].hot[0]
  const final = i === frames.length - 1
  const locked = acc?.cells[0] ?? (final ? frames.at(-2).rows.at(-1).cells[0] : 0)
  return (
    <div className="hand">
      <div className="handHead">
        <span>点数</span>
        <span>到达这一分数的概率</span>
      </div>
      {scores.cells.map((points, k) => {
        const value = odds.cells[k]
        const current = scores.hot.includes(k) || (!i && !k)
        return (
          <div
            key={points}
            className={'score' + (current ? ' target' : '') + (odds.done.includes(k) ? ' feeding' : '')}
          >
            <span className="playingCard">{points}</span>
            <div className="barSpace">
              <div style={{ width: (value || 0) * 100 + '%' }} />
            </div>
            <span className="odds">{value ?? '—'}</span>
          </div>
        )
      })}
      <div className="readingSum">
        满 {stop} 分停牌
        <span>
          累计概率 <strong>{locked}</strong>
        </span>
      </div>
    </div>
  )
}

function Words({ frame, frames, i }) {
  const [words, original] = frames[0].rows
  const end = frame.rows.at(-1).cells
  const last = i === frames.length - 1
  const string = original.cells.join('')
  const success = end.at(-1) === '✓'
  const start = last ? string.length - 3 : frame.rows[1].hot[0]
  const chosen = success || last ? string.slice(start, end.length) : ''
  return (
    <div className="breakWords">
      <div className="dictionary" aria-label="词典">
        {words.cells.map((word) => (
          <span key={word} className={word === chosen ? 'used' : ''}>
            {word}
          </span>
        ))}
      </div>
      <div
        className="breakLine"
        style={{ '--count': original.cells.length, '--from': start, '--length': end.length - start }}
      >
        <i aria-hidden="true" />
        {original.cells.map((x, j) => (
          <div className={j >= start && j < end.length ? 'inside' : ''} key={j}>
            {x}
            <small className={end[j] === '✓' ? 'possible' : ''}>{end[j]}</small>
          </div>
        ))}
      </div>
      <div className="wordCut" key={i}>
        {last
          ? success
            ? 'cats + and + dog'
            : 'catsan  ×  dog'
          : success
            ? (start ? string.slice(0, start) + ' + ' : '') + chosen
            : '✓ 表示前面的字母能拼成单词'}
      </div>
    </div>
  )
}
const animals = { 鸡: '🐔', 公鸡: '🐓', 母鸡: '🐔', 小鸡: '🐤', 兔: '🐇' }
function Animal({ name }) {
  return (
    <span>
      <span aria-hidden="true" className="animal">
        {animals[name]}
      </span>
      {name}
    </span>
  )
}
function Farm({ frame, frames, i }) {
  const count = frames[0].rows[0].cells[0]
  const delta = frames[1].rows[0].cells.at(-1)
  const odd = delta % 2
  return (
    <div className="farm">
      <div className="animalSum">
        <div>
          <Animal name="鸡" />
          <b>{i < 2 || odd ? count : frame.rows[1].cells[0]}</b>
        </div>
        <span>+</span>
        <div>
          <Animal name="兔" />
          <b>{i < 2 || odd ? 0 : frame.rows[1].cells[1]}</b>
        </div>
      </div>
      <div className="farmMath" key={i}>
        {i === 0
          ? count + ' × 2 = ' + count * 2 + ' 只脚'
          : i === 1
            ? delta + ' ÷ 2 = ' + Math.floor(delta / 2) + (odd ? ' 余 1' : '')
            : odd
              ? '还多出 1 只脚，凑不成一对'
              : i === 2
                ? '鸡和兔一共 ' + count + ' 只'
                : frame.rows[2].cells.join(' + ') + ' = ' + (count * 2 + delta) + ' 只脚'}
      </div>
    </div>
  )
}
function Chickens({ frame, i }) {
  const initial = i === 0 || i === 3
  const columns = frame.rows[0].cells.length
  return (
    <div className="chickens" style={{ '--cols': columns }}>
      {frame.rows.map((r, k) => (
        <div className="flock" key={r.label}>
          <span>{animals[r.label] ? <Animal name={r.label} /> : r.label}</span>
          {r.cells.map((x, j) => (
            <span className={r.hot.includes(j) ? 'wanted' : ''} key={j}>
              {animals[x] ? <Animal name={x} /> : x}
            </span>
          ))}
        </div>
      ))}
      {initial && <div className="flockUnit">{i === 0 ? '每只的价钱，单位是文' : '正好花完 100 文'}</div>}
    </div>
  )
}
const figures = { 240: Chickens, 241: Farm, 410: Words, 632: Hand }
export default function Examples(props) {
  const Figure = figures[props.p.n]
  return (
    <div className="exampleFig">
      <Figure {...props} />
    </div>
  )
}
