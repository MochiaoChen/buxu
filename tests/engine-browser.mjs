import { extras } from './extraPractice.js'
// Loaded over HTTP by engine.mjs. Use the actual browser worker, bundled WASM
// and Python judge. No imports from UI code or browser automation libraries.
import { run } from './engine.js'
import guide from './guide.js'

const log = (message) => fetch('report', { method: 'POST', body: JSON.stringify({ log: message }) })
function verify(condition, label, detail) {
  if (!condition) throw new Error(label + ' ' + JSON.stringify(detail ?? '').slice(0, 1300))
}
export async function test() {
  const { problems } = await (await fetch('bank.json')).json()
  problems.push(...extras)
  const bank = new Map(problems.map((p) => [p.n, p]))
  verify(bank.size === 166 && problems.length === 166, 'Expected 166 distinct exercises', bank.size)
  const submit = (n, code, mode = 'all', custom = '', idx = 0) =>
    run(bank.get(n), code ?? bank.get(n).ref, mode, custom, idx)
  const single = (n, args, code, mode = 'all') => submit(n, code, mode, JSON.stringify(args))
  const accepts = (r, label) =>
    verify(
      !r.error && r.passed === true && r.cases?.length > 0 && r.cases.every((c) => c.status === 'ok'),
      label,
      r,
    )
  const rejects = (r, label) =>
    verify(!r.error && r.passed === false && r.cases?.some((c) => c.status === 'wa'), label, r)
  await log(
    'Headless Chromium ' +
      navigator.userAgent.match(/(?:Headless)?Chrome\/[\d.]+/)?.[0] +
      ' · real module worker and Pyodide',
  )
  let count = 0
  for (const p of problems) {
    const r = await submit(p.n)
    accepts(r, p.id + ' reference')
    verify(r.cases.length === p.caseCount && p.caseCount > 0, p.id + ' incomplete case set', r)
    count += r.cases.length
    if (p.n === 112)
      verify(
        r.cases[0].expected === '2561327494111820313' && r.cases[0].actual === r.cases[0].expected,
        'Large integer lost precision',
        r,
      )
  }
  await log('PASS ' + problems.length + ' reference submissions · ' + count + ' total cases')

  for (const p of problems) {
    // A syntactically valid empty answer must fail the grader, not the parser.
    rejects(await submit(p.n, 'def solve(*args):\n    return None'), p.id + ' accepted an empty answer')
  }
  await log('PASS ' + problems.length + ' empty answers rejected')

  rejects(await single(225, [[0, 2, 0, 1]], 'def solve(a): return [2,1,0,0]'), '225 accepted a copy')
  rejects(await single(332, [[2, 1, 0]], 'def solve(a): return sorted(a)'), '332 accepted a copy')
  rejects(
    await single(225, [[2, 0, 3]], 'def solve(a):\n    a[:] = [2,3,0]\n    return []'),
    '225 ignored bad return',
  )
  rejects(
    await single(332, [[2, 1, 0]], 'def solve(a):\n    a.sort()\n    return a.copy()'),
    '332 accepted an equal but different object',
  )
  rejects(await single(203, [[1, 1, 2]], 'def solve(a): return len(set(a))'), '203 ignored deduplicated prefix')
  accepts(
    await single(203, [[1, 1, 2]], 'def solve(a):\n    a[:2]=[1,2]\n    return 2'),
    '203 prefix with unused tail',
  )
  rejects(await single(418, [[1, 2, 3]], 'def solve(a): return [a]*6'), '418 accepted duplicate permutations')
  accepts(await single(418, [[1, 2]], 'def solve(a): return [[2,1],[1,2]]'), '418 outer order')
  accepts(await single(411, [3, 2], 'def solve(n,k): return [[3,2],[2,1],[3,1]]'), '411 combination order')
  rejects(await single(106, [[1, 1]], 'def solve(a): return 1'), '106 accepted integer as boolean')
  rejects(await single(630, ['1101111'], 'def solve(s): return []'), '630 accepted no solution')
  rejects(await single(630, ['1101111'], 'def solve(s): return [1,1,0,1,1,1,1]'), '630 ignored recurrence')
  rejects(await single(630, ['1101111'], 'def solve(s): return [1,1,2,3]'), '630 ignored original digits')
  accepts(await single(630, ['1101111'], 'def solve(s): return [110,1,111]'), '630 alternate split')
  accepts(await single(630, ['1101111'], 'def solve(s): return [11,0,11,11]'), '630 second valid split')
  accepts(await single(630, ['0123'], 'def solve(s): return []'), '630 with no valid split')
  rejects(await single(505, ['2 +'], 'def solve(s): return 2'), '505 expected ValueError')
  accepts(await single(505, ['2 +'], 'def solve(s): raise ValueError()'), '505 custom exception')
  const ex = await single(505, ['2 +'], 'def solve(s): raise IndexError()')
  verify(
    !ex.passed && ex.cases?.[0].status === 're' && ex.cases[0].error.includes('IndexError'),
    '505 accepted wrong exception type',
    ex,
  )
  rejects(await single(505, ['7 2 /'], 'def solve(s): return 3'), '505 integer division')
  accepts(await single(121, [[1, 2], 2], 'def solve(a,k): return 1.500001'), '121 float tolerance')
  rejects(await single(121, [[1, 2], 2], 'def solve(a,k): return 1.5002'), '121 excessive float error')
  await log('PASS in-place, prefix, order, type, Fibonacci, exception and floating-point checks')

  const sample = await submit(115, null, 'sample')
  accepts(sample, 'sample')
  verify(sample.cases.length === 2, 'sample count', sample)
  const custom = await single(115, [[12, 10, 0, 19]])
  accepts(custom, 'custom')
  verify(custom.cases.length === 1 && custom.cases[0].expected === '31', 'custom expected output', custom)
  verify((await submit(115, null, 'all', '[[]')).error, 'Malformed JSON must fail')
  verify((await submit(115, null, 'all', '[[],[]]')).error, 'Wrong argument count must fail')
  const syntax = await submit(115, 'def solve(a)\n    return 0')
  verify(syntax.error?.includes('SyntaxError') && syntax.error.includes('第 1 行'), 'syntax error line', syntax)
  const bad = await single(115, [[]], 'def solve(a):\n    print("开始")\n    return a[0]')
  verify(
    bad.cases?.[0].status === 're' &&
      bad.cases[0].stdout === '开始\n' &&
      bad.cases[0].error.includes('第 3 行'),
    'runtime error line or stdout',
    bad,
  )
  const traceCode =
    'def solve(a):\n    s = 0\n    for x in a:\n        if x > 10:\n            s += x\n    return s'
  const trace = await single(115, [[12, 5, 19]], traceCode, 'trace')
  accepts(trace, 'trace custom input')
  verify(
    trace.trace.some((f) => f.func === 'solve' && f.line === 5 && f.vars.s === '12' && f.vars.x === '19'),
    'trace local state',
    trace.trace,
  )
  verify(
    trace.trace.at(-1).vars['返回'] === '31' && trace.trace.at(-1).line === 6,
    'trace return value',
    trace.trace,
  )
  const second = await submit(115, traceCode, 'trace', '', 1)
  accepts(second, 'trace selected case')
  verify(
    second.cases.length === 1 && second.trace[0].vars.a === sample.cases[1].input,
    'trace wrong case index',
    second,
  )
  const many = await single(115, [Array(220).fill(12)], traceCode, 'trace')
  accepts(many, 'trace cap')
  verify(many.trace.length === 160 && many.cases[0].actual === '2640', 'trace cap changed program output', many)
  const recursion = await single(238, ['abc'], null, 'trace')
  accepts(recursion, 'recursive trace')
  const returns = recursion.trace.filter((f) => f.vars['返回'] !== undefined).map((f) => f.vars['返回'])
  verify(returns.join('|') === "'c'|'cb'|'cba'", 'recursive calls did not unwind in order', returns)
  const crashed = await single(115, [[]], 'def solve(a):\n    i = 0\n    return a[i]', 'trace')
  verify(
    crashed.cases[0].status === 're' && crashed.trace.some((f) => f.line === 3 && f.vars.i === '0'),
    'trace lost locals on error',
    crashed,
  )
  const failed = await single(115, [[12, 10, 19]], traceCode.replace('> 10', '>= 10'), 'trace')
  rejects(failed, 'trace wrong answer')
  verify(
    failed.trace.at(-1).vars['返回'] === '41' && failed.cases[0].expected === '31',
    'wrong answer trace lost',
    failed,
  )
  await log(
    'PASS sample, custom input, syntax/runtime feedback and trace with locals, selected case, recursion, limit, errors and wrong answer',
  )

  verify(guide.length === 20, 'Expected 20 Python guide programs', guide.length)
  for (const [i, g] of guide.entries()) {
    const result = await submit(g.n, g.code, 'try')
    verify(
      !result.error && result.stdout?.trimEnd() === g.output,
      'Guide program ' + (i + 1) + ' ' + g.title,
      result,
    )
  }
  await log('PASS ' + guide.length + ' Python guide programs')

  const timed = await submit(115, 'def solve(a):\n    while True:\n        pass')
  verify(timed.error?.includes('超时'), 'Infinite loop did not trigger worker timeout', timed)
  accepts(await single(115, [[11, 30]]), 'Fresh worker after timeout')
  await log('PASS worker timeout and recovery')
  await fetch('report', { method: 'POST', body: JSON.stringify({ done: true }) })
}
