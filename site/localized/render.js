// Translate only display props on native elements, before React reconciles them.
// No DOM walks, mutation observer, changes to input values or translated comparison keys.
import { Fragment } from 'react'
import { locale, t } from '../i18n'
const attrs = ['aria-label', 'title', 'placeholder', 'aria-valuetext', 'alt']
const raw = new Set(['textarea', 'code', 'pre', 'style', 'script', 'kbd', 'samp'])
function children(nodes) {
  if (!Array.isArray(nodes)) return t(nodes)
  // A sentence split by numeric or string interpolation can reorder in translation.
  if (nodes.every((n) => typeof n === 'string' || typeof n === 'number')) {
    const original = nodes.join('')
    const line = t(original)
    if (line !== original && (locale === 'zh-TW' || !/[\u4e00-\u9fff]/.test(line) || locale === 'ja'))
      return line
  }
  return nodes.map((n) => (Array.isArray(n) ? children(n) : t(n)))
}
export function localize(type, props) {
  if (
    locale === 'zh-CN' ||
    (typeof type !== 'string' && type !== Fragment) ||
    !props ||
    props.translate === 'no'
  )
    return props
  const out = { ...props }
  for (const key of attrs) if (typeof props[key] === 'string') out[key] = t(props[key])
  if (!raw.has(type) && props.className !== 'lineText' && props.children != null) {
    out.children = children(props.children)
    if (
      (type === 'text' || type === 'tspan') &&
      typeof props.children === 'string' &&
      typeof out.children === 'string' &&
      out.children !== props.children &&
      !out.textLength &&
      locale === 'en'
    ) {
      const width = (s) =>
        Array.from(s).reduce(
          (sum, c) => sum + (/[\u3400-\u9fff]/.test(c) ? 1 : /[ilI. ',]/.test(c) ? 0.3 : 0.6),
          0,
        )
      const limit = Math.max(1.8, width(props.children) * 1.22)
      if (width(out.children) > limit) {
        out.textLength = limit + 'em'
        out.lengthAdjust = 'spacingAndGlyphs'
      }
    }
  }
  return out
}
