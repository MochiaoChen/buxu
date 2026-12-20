import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'

// basicSetup registers the default highlighter as a fallback. A regular
// highlighter takes precedence, regardless of the order of the extensions.
export const pythonTokens = HighlightStyle.define([
  { tag: [t.keyword, t.modifier], class: 'py-keyword' },
  { tag: [t.number, t.bool, t.null, t.atom], class: 'py-numeric' },
  { tag: [t.string, t.docString], class: 'py-string' },
  { tag: [t.escape, t.meta], class: 'py-spot' },
  { tag: [t.comment], class: 'py-dim' },
  {
    tag: [
      t.function(t.definition(t.variableName)),
      t.function(t.variableName),
      t.function(t.propertyName),
      t.typeName,
      t.className,
    ],
    class: 'py-func',
  },
  { tag: [t.name, t.punctuation], class: 'py-ink' },
  { tag: t.operator, class: 'py-keyword' },
  { tag: t.standard(t.variableName), class: 'py-func' },
  { tag: t.invalid, class: 'py-invalid' },
])

// Palette changes are inherited from :root. Keep this extension installed
// across mode changes so the document, cursor and undo history stay intact.
const chrome = EditorView.theme({
  '&.cm-editor': { color: 'var(--ink)', backgroundColor: 'var(--panel)' },
  '.cm-content': { caretColor: 'var(--ink)' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--ink)' },
  '.cm-scroller .cm-gutters': { color: 'var(--dim)', backgroundColor: 'var(--panel)' },
  '.cm-activeLineGutter': { color: 'var(--ink)', backgroundColor: 'var(--soft)' },
  '.cm-activeLine:not(.codeFocus)': {
    backgroundColor: 'color-mix(in srgb, var(--soft) 65%, transparent)',
  },
  '.cm-selectionBackground': { backgroundColor: 'var(--tint)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
    backgroundColor: 'color-mix(in srgb, var(--spot) 25%, var(--panel))',
  },
  '.cm-selectionMatch, .cm-searchMatch': {
    backgroundColor: 'color-mix(in srgb, var(--good) 17%, transparent)',
  },
  '.cm-searchMatch-selected, .cm-matchingBracket': {
    backgroundColor: 'var(--tint)',
    outline: '1px solid var(--spot)',
    outlineOffset: '-1px',
    borderRadius: '2px',
  },
  '.cm-nonmatchingBracket': { class: 'py-invalid' },
  '.cm-foldPlaceholder': {
    color: 'var(--dim)',
    backgroundColor: 'var(--soft)',
    borderColor: 'var(--line)',
  },
  '.cm-panels, .cm-tooltip': {
    color: 'var(--ink)',
    backgroundColor: 'var(--panel)',
    borderColor: 'var(--line)',
  },
  '.cm-tooltip': {
    borderRadius: '6px',
    boxShadow: '0 4px 12px rgb(0 0 0 / 12%)',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--code, monospace)' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    color: 'var(--onspot)',
    backgroundColor: 'var(--spot)',
  },
  '.cm-tooltip-autocomplete-disabled ul li[aria-selected]': {
    color: 'var(--dim)',
    backgroundColor: 'var(--soft)',
  },
  '.cm-search .cm-textfield, .cm-search .cm-button': {
    color: 'var(--ink)',
    background: 'var(--soft)',
    borderColor: 'var(--line)',
    borderRadius: '4px',
  },
  '.cm-search .cm-button:hover, .cm-search .cm-button:active': {
    background: 'var(--tint)',
    borderColor: 'var(--spot)',
  },
  '.cm-search input[type=checkbox]': { accentColor: 'var(--spot)' },
})

export const editorStyle = [syntaxHighlighting(pythonTokens), chrome]
