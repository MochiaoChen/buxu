import { acceptCompletion, autocompletion, completionKeymap } from '@codemirror/autocomplete'
import { localCompletionSource } from '@codemirror/lang-python'
import { syntaxTree } from '@codemirror/language'
import { Prec } from '@codemirror/state'
import { keymap } from '@codemirror/view'

const words = (type, names) => names.split(' ').map((label) => ({ label, type }))
const basics = [
  ...words(
    'function',
    'print input len range int float str bool list dict set tuple sum min max abs round sorted enumerate zip reversed',
  ),
  ...words(
    'keyword',
    'if elif else for while in break continue def return and or not is import from as pass True False None',
  ),
]
const strings = words(
  'method',
  'split strip join replace lower upper find count startswith endswith isdigit',
)
const lists = words('method', 'append extend insert remove pop sort reverse count index clear copy')
const dictionaries = words('method', 'get keys values items update pop clear copy')
const methods = [...lists, ...strings, ...dictionaries, ...words('method', 'add discard')]

function memberOptions(receiver) {
  switch (receiver?.name) {
    case 'String':
    case 'FormatString':
      return strings
    case 'ArrayExpression':
      return lists
    case 'DictionaryExpression':
      return dictionaries
    default:
      return methods
  }
}

export function beginnerCompletions(context) {
  const { state, pos } = context
  const node = syntaxTree(state).resolveInner(pos, -1)
  if (node.to !== pos || pos - node.from < 2) return null
  const prefix = state.sliceDoc(node.from, pos)
  if (!/^[\p{ID_Start}_]\p{ID_Continue}+$/u.test(prefix)) return null

  let candidates
  if (node.name === 'PropertyName') {
    candidates = memberOptions(node.parent?.firstChild)
  } else {
    const local = localCompletionSource(context)
    if (!local || local.from !== node.from) return null
    candidates = [...local.options, ...basics]
  }

  const options = []
  for (const option of candidates) {
    if (option.label === prefix || !option.label.startsWith(prefix)) continue
    if (options.some((item) => item.label === option.label)) continue
    options.push(option)
    if (options.length === 5) break
  }
  // Preserve local-first order and recompute the shortlist on each keystroke.
  return options.length ? { from: node.from, options, filter: false } : null
}

export const beginnerCompletion = [
  autocompletion({
    override: [beginnerCompletions],
    defaultKeymap: false,
    interactionDelay: 0,
  }),
  Prec.highest(
    keymap.of([
      ...completionKeymap.filter((binding) => binding.key !== 'Enter'),
      { key: 'Tab', run: acceptCompletion },
    ]),
  ),
]
