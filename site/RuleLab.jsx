/** @jsxImportSource ./localized */
import React, { useState } from 'react'
import { ArrowUpToLine, ChevronDown, RotateCcw } from 'lucide-react'
import './rulelab.css'

const inputs = [7, 9, 10, 15, 22, 30]
const original = [
  { id: 'three', label: '能被 3 整除', word: 'Fizz', matches: (n) => n % 3 === 0 },
  { id: 'five', label: '能被 5 整除', word: 'Buzz', matches: (n) => n % 5 === 0 },
  { id: 'both', label: '能被 3 和 5 整除', word: 'FizzBuzz', matches: (n) => n % 3 === 0 && n % 5 === 0 },
]

function expected(n) {
  return (n % 3 === 0 ? 'Fizz' : '') + (n % 5 === 0 ? 'Buzz' : '') || String(n)
}

function run(n, rules) {
  const hit = rules.findIndex((rule) => rule.matches(n))
  return { hit, output: rules[hit]?.word ?? String(n) }
}

export default function RuleLab() {
  const [n, setN] = useState(9)
  const [rules, setRules] = useState(original)
  const [witness, setWitness] = useState(null)
  const { hit, output } = run(n, rules)
  const correct = output === expected(n)
  const fixed = rules[0].id === 'both'
  const trace = n + rules.map((rule) => rule.id).join('-')
  const explanation = !correct
    ? `${n} 能被 3 和 5 整除，可程序报完 ${output} 就停了。哪条规则应该先查？`
    : fixed
      ? `先查公倍数，${witness} 就会报 FizzBuzz。只满足一个条件的数仍会接着往下查。`
      : witness
        ? `${n} 这次报对了。再试试刚才出错的 ${witness}，看看程序停在哪一步。`
        : hit === -1
          ? `${n} 不符合任何一条规则，程序就报原数。换个数试试。`
          : `${n} 只符合一条规则。有没有哪个数能同时符合好几条？`

  function choose(value) {
    setN(value)
    if (run(value, rules).output !== expected(value)) setWitness(value)
  }

  function reset() {
    setRules(original)
    setN(9)
    setWitness(null)
  }

  return (
    <details className="ruleLab">
      <summary>
        找个反例
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="rlBody">
        <div>3 和 5 的公倍数应该报 FizzBuzz。输入哪个数，程序会给出错误的答案？</div>
        <div className="rlInputs" role="group" aria-label="选择输入">
          {inputs.map((value) => (
            <button
              type="button"
              key={value}
              aria-label={`输入 ${value}`}
              aria-pressed={n === value}
              onClick={() => choose(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="rlCaption">
          {witness ? '点一条规则，把它移到最前面。' : '从上往下查，遇到第一条符合的就停。'}
        </div>
        <div className="rlRules" role="group" aria-label="检查顺序">
          {rules.map((rule, index) => {
            const skipped = hit !== -1 && index > hit
            const status = skipped ? '未检查' : hit === index ? '命中' : '不符合'
            const movable = witness && index > 0
            return (
              <button
                type="button"
                key={rule.id}
                data-rule={rule.id}
                data-state={skipped ? 'skip' : hit === index ? 'hit' : 'miss'}
                aria-label={`第 ${index + 1} 条，${rule.label}报 ${rule.word}，${status}${movable ? '，移到最前' : ''}`}
                aria-disabled={!movable}
                tabIndex={movable ? 0 : -1}
                onClick={() => movable && setRules([rule, ...rules.filter((other) => other !== rule)])}
              >
                <span className="rlIndex">{index + 1}</span>
                <span className="rlCondition">
                  {rule.label}
                  <span className="rlWord">→ {rule.word}</span>
                </span>
                <span key={trace} className="rlState" style={{ animationDelay: `${index * 110}ms` }}>
                  {status}
                </span>
                {movable && <ArrowUpToLine aria-hidden="true" />}
              </button>
            )
          })}
        </div>
        <div role="status" aria-atomic="true">
          <div className="rlOutput" data-correct={correct}>
            <div>实际<strong>{output}</strong></div>
            <div>预期<strong>{expected(n)}</strong></div>
          </div>
          <div className="rlNote">{explanation}</div>
        </div>
        <button type="button" className="rlReset" onClick={reset}>
          <RotateCcw aria-hidden="true" /> 重来
        </button>
      </div>
    </details>
  )
}
