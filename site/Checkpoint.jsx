/** @jsxImportSource ./localized */
import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X, RotateCcw, ChevronDown } from 'lucide-react'
import { S, P, save, paths, solved, day } from './model.js'
import { ladders } from './ladders/index.js'
import { questions } from './checks/index.js'
import { attempt, pickChecks, dueChecks, stillLearning } from './checks/queue.js'
import RuleLab from './RuleLab.jsx'
import './checks.css'

function newSet(mode, seen) {
  return pickChecks(mode, S, day(), seen).map((item) => {
    const { id, group, index } = item
    const q = questions[group][index]
    // Rotate the choices between visits. Keep a stable order while answering.
    const offset = (S.checks[id]?.rounds || 0) % q.choices.length
    const order = q.choices.map((_, i) => (i + offset) % q.choices.length)
    return { ...item, ...q, order }
  })
}

function Recap({ items, results, mode, restart, seen }) {
  const successes = results.filter((r) => r.first).length
  const skipped = results.filter((r) => r.pick == null).length
  const doubts = items.filter((_, i) => !results[i].first)
  const remaining = mode === 'review' ? dueChecks(S.checks) : []
  const untouched = remaining.filter((q) => !seen.includes(q.id))
  const moreToday =
    mode === 'review' && !remaining.length
      ? stillLearning(S.checks).filter((q) => !seen.includes(q.id)).length
      : 0
  const carry = items.some((q) => S.checks[q.id]?.missed && day(S.checks[q.id].missed) === day())
  const group = (doubts.find((q) => S.checks[q.id]?.missed) || doubts[0] || items[0]).group
  const route = ladders[group]
  const example = doubts.length > 0
  const n = example ? route.ids[0] : route.ids.find((n) => !solved(n)) || route.ids[2]
  return (
    <section className="checkRecap">
      <h1 tabIndex={-1}>
        {skipped === items.length ? '这轮跳过了全部题目' : '这轮有 ' + successes + ' 题一次答对'}
      </h1>
      <p>
        {skipped > 0 && skipped < items.length ? '跳过 ' + skipped + ' 题。' : ''}
        {carry
          ? '做错的题已放进「复习」。明天再试，第一次答对就能移出。'
          : skipped
            ? '跳过不记对错，待复习的题会保留。'
            : '随手练单独记录，不改变编程题的难度。'}
      </p>
      <div className="reviewLines">
        {items.map(({ id, group, prompt, choices, answer }, i) => {
          const r = results[i]
          return (
            <details key={id}>
              <summary aria-describedby={'question-' + id}>
                <span>{paths[group].title}</span>
                <small className={r.first ? 'checkGood' : ''}>
                  {r.pick == null ? '已跳过' : r.first ? '一次答对' : r.fixed ? '已改对' : '再想想'}
                </small>
                <ChevronDown />
              </summary>
              <p id={'question-' + id}>{prompt}</p>
              {!r.first && r.pick != null && (
                <p>
                  你选了「{choices[r.pick][0]}」。{choices[r.pick][1]}
                </p>
              )}
              <p>
                <b>{choices[answer][0]}</b>　{choices[answer][1]}
              </p>
              <a className="textLink" href={'#p/' + ladders[group].ids[0] + '/path' + group}>
                看例题 <ArrowRight />
              </a>
            </details>
          )
        })}
      </div>
      {mode === '0' && <RuleLab />}
      <div className="flex wrapline gap recapActions">
        {remaining.length || moreToday ? (
          <button className="btn primary" onClick={() => restart(!untouched.length && !moreToday)}>
            {moreToday
              ? '再看 ' + moreToday + ' 道错题'
              : untouched.length
                ? '继续复习 · 还有 ' + untouched.length + ' 题没看'
                : '再练跳过的 ' + remaining.length + ' 题'}{' '}
            <ArrowRight />
          </button>
        ) : (
          <a className="btn primary" href={'#p/' + n + '/path' + group}>
            {n === route.ids[0] ? '看例题' : solved(n) ? '再写一次' : '自己写'} · {P[n].title} <ArrowRight />
          </a>
        )}
        {mode !== 'review' && (
          <button className="textLink" onClick={() => restart()}>
            <RotateCcw />
            {mode === undefined ? '换三题' : '再练一次'}
          </button>
        )}
      </div>
    </section>
  )
}

export default function Checkpoint({ mode }) {
  const [items, setItems] = useState(() => newSet(mode))
  const [previous, setPrevious] = useState([])
  const seen = [...previous, ...items.map((q) => q.id)].slice(-paths.length * 2)
  const [results, setResults] = useState([])
  const [tried, setTried] = useState([])
  const feedback = useRef(null)
  const heading = useRef(null)
  const i = results.length
  const current = items[i]
  const pick = tried.at(-1)
  const correct = current && pick === current.answer
  const review = mode === 'review'
  const back = review ? '#review' : mode != null && items.length ? '#courses/topic/' + mode : '#courses'
  const label = review ? '复习' : mode != null && items.length ? '回到专题' : '课程'
  function choose(k) {
    if (!current || correct || tried.includes(k)) return
    if (!tried.length) {
      attempt(S.checks, current.id, k === current.answer)
      save(true)
    }
    setTried([...tried, k])
  }
  function next() {
    if (!current) return
    setResults([...results, { first: tried[0] === current.answer, pick: tried[0], fixed: correct }])
    setTried([])
  }
  function restart(reset = false) {
    const history = reset ? [] : seen
    setResults([])
    setTried([])
    setPrevious(history)
    setItems(newSet(mode, history))
  }
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [items, i])
  useEffect(() => {
    if (pick != null) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [pick])
  useEffect(() => {
    function press(e) {
      if (
        !current ||
        e.defaultPrevented ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat ||
        e.isComposing ||
        !heading.current?.contains(e.target) ||
        e.target.closest('input,textarea,select,[contenteditable]') ||
        document.querySelector('dialog[open],[role="dialog"],.top nav.show')
      )
        return
      if (/^[123]$/.test(e.key)) {
        e.preventDefault()
        choose(current.order[Number(e.key) - 1])
      }
      if (
        e.key === 'Enter' &&
        correct &&
        (!e.target.closest('button,a') || e.target.closest('.checkOptions'))
      ) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })
  return (
    <main className="wrap checkpoint">
      <header className="flex between">
        <a href={back} className="textLink">
          <ArrowLeft />
          {label}
        </a>
        <span>
          {review ? '错题回顾' : '随手练'}　{Math.min(i + 1, items.length)} / {items.length}
        </span>
      </header>
      <div className="checkSteps" aria-hidden="true">
        {items.map(({ id }, j) => (
          <i key={id} className={j < i || (j === i && correct) ? 'done' : i === j ? 'now' : ''} />
        ))}
      </div>
      <div className="checkStage" key={i} ref={heading}>
        {!items.length ? (
          <section>
            <h1 tabIndex={-1}>{review ? '随手练没有待复习的题了。' : '找不到这个专题。'}</h1>
            <a className="textLink" href="#check">
              随手练三题 <ArrowRight />
            </a>
          </section>
        ) : !current ? (
          <Recap items={items} results={results} restart={restart} mode={mode} seen={seen} />
        ) : (
          <>
            <div className="over">
              <span className="pin" />
              {paths[current.group].title}
            </div>
            <h1 id="checkPrompt" tabIndex={-1}>
              {current.prompt}
            </h1>
            <div className="checkOptions" role="group" aria-labelledby="checkPrompt">
              {current.order.map((k, j) => {
                const selected = tried.includes(k)
                const right = selected && k === current.answer
                return (
                  <button
                    type="button"
                    key={k}
                    aria-disabled={selected || correct}
                    aria-keyshortcuts={String(j + 1)}
                    tabIndex={selected || correct ? -1 : 0}
                    className={right ? 'checkRight' : selected ? 'checkWrong' : ''}
                    onClick={() => choose(k)}
                  >
                    <kbd>{j + 1}</kbd>
                    <span>{current.choices[k][0]}</span>
                    {selected && (right ? <Check aria-label="正确" /> : <X aria-label="错误" />)}
                  </button>
                )
              })}
            </div>
            <div ref={feedback} className="checkAfter">
              <div aria-live="polite" aria-atomic="true">
                {pick != null && (
                  <p key={pick} className="checkFeedback">
                    <b className={correct ? 'checkGood' : 'checkAgain'}>
                      {correct ? (tried.length === 1 ? '答对了' : '这次对了') : '再想想'}
                    </b>
                    {current.choices[pick][1]}
                  </p>
                )}
              </div>
              <div className="flex between">
                {!correct ? (
                  <small>
                    {tried.length ? '可以换个答案。' : <span className="keyHelp">按 1、2、3 选择</span>}
                  </small>
                ) : (
                  <small className="keyHelp">按 Enter 继续</small>
                )}
                {correct ? (
                  <button type="button" className="btn primary checkNext" onClick={next}>
                    {i + 1 === items.length ? '看结果' : '下一题'} <ArrowRight />
                  </button>
                ) : (
                  <button type="button" className="textLink checkSkip" onClick={next}>
                    {tried.length ? '稍后再练' : '跳过'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
