import assert from 'node:assert/strict'
import { CompletionContext } from '@codemirror/autocomplete'
import { python } from '@codemirror/lang-python'
import { EditorState } from '@codemirror/state'
import { beginnerCompletions } from '../site/completion.js'

function labels(doc) {
  const state = EditorState.create({ doc, extensions: [python()] })
  const result = beginnerCompletions(new CompletionContext(state, doc.length, false))
  return result?.options.map((item) => item.label) ?? []
}

for (const doc of [
  'p',
  'pt',
  'print',
  'for',
  'Arith',
  'mem',
  '# pr',
  '"pr',
  '"""\npr',
  'x.pr',
  '"hi".ap',
  '[].sp',
])
  assert.deepEqual(labels(doc), [], doc)
assert.deepEqual(labels('prize = 1\nprize = 2\npr'), ['prize', 'print'])
assert.deepEqual(labels('def solve(student_name):\n    stu'), ['student_name'])
assert.deepEqual(labels('def solve():\n    pass\nsol'), ['solve'])
assert.deepEqual(labels('fo'), ['for'])
assert.deepEqual(labels('values.ap'), ['append'])
assert.deepEqual(labels('"hello".sp'), ['split'])
const many = 'aa1=1\naa2=2\naa3=3\naa4=4\naa5=5\naa6=6\n'
assert.equal(labels(many + 'aa').length, 5)
console.log('PASS beginner Python completions')
