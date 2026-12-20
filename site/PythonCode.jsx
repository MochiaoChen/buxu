import React, { useMemo } from 'react'
import { pythonLanguage } from '@codemirror/lang-python'
import { highlightCode } from '@lezer/highlight'
import { pythonTokens } from './editorStyle'

// Parse once across line boundaries so multiline strings retain their context.
export function pythonLines(code) {
  const lines = [[]]
  highlightCode(
    code,
    pythonLanguage.parser.parse(code),
    pythonTokens,
    (text, classes) => {
      const row = lines[lines.length - 1]
      row.push(classes ? <span key={row.length} className={classes}>{text}</span> : text)
    },
    () => lines.push([]),
  )
  return lines
}

export default function PythonCode({ code, line }) {
  const lines = useMemo(() => pythonLines(code), [code])
  if (line != null) return lines[line - 1] ?? null
  return lines.map((row, i) => <React.Fragment key={i}>{i > 0 && '\n'}{row}</React.Fragment>)
}
