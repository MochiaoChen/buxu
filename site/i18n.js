// Dictionary lookups use the original strings. State, code and the judge keep canonical values.
export const languages = { 'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語' }
const storage = 'buxu.language'
const valid = (x) => Object.hasOwn(languages, x)
export let locale = 'zh-CN'
const aliases = {
  zh: 'zh-CN',
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
  tw: 'zh-TW',
  'en-US': 'en',
  'ja-JP': 'ja',
}
export function initialLocale() {
  const fromURL = new URL(location.href).searchParams.get('lang')
  const chosen = Object.hasOwn(aliases, fromURL) ? aliases[fromURL] : fromURL
  if (valid(chosen)) return chosen
  try {
    const saved = localStorage.getItem(storage)
    if (valid(saved)) return saved
  } catch {}
  return 'zh-CN'
}
const normalize = (text) => text.trim().replace(/\s+/gu, ' ')
const hasHan = /[\u3400-\u9fff]/
let lookup,
  traditional,
  request = 0
const cache = new Map()
function makeTables(groups) {
  const exact = new Map(),
    patterns = []
  for (const dict of groups) {
    for (const [source, pair] of Object.entries(dict)) {
      if (!Array.isArray(pair) || pair.length !== 2) continue
      const key = normalize(source)
      if (!/\{\d+\}/.test(key)) {
        exact.set(key, pair)
        continue
      }
      const indices = []
      const parts = key.split(/(\{\d+\})/g).map((chunk, i) => {
        if (!(i % 2)) return chunk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        indices.push(+chunk.slice(1, -1))
        return '(.{1,140}?)'
      })
      patterns.push({
        match: new RegExp('^' + parts.join('') + '$', 'u'),
        indices,
        pair,
        score: key.replace(/\{\d+\}/g, '').length,
      })
    }
  }
  return { exact, patterns: patterns.sort((a, b) => b.score - a.score) }
}
async function load(target) {
  if (target === 'zh-TW' && !traditional) {
    const { Converter } = await import('opencc-js/cn2t')
    traditional = Converter({ from: 'cn', to: 'twp' })
  }
  if ((target === 'en' || target === 'ja') && !lookup) {
    const dictionaries = import.meta.glob('./locales/*.js', { import: 'default' })
    const manual = await Promise.all(Object.values(dictionaries).map((f) => f()))
    lookup = createLookup(manual)
  }
}
export async function chooseLanguage(target, save = true) {
  if (!valid(target)) return
  const id = ++request
  await load(target)
  if (id !== request) return
  locale = target
  document.documentElement.lang = target
  cache.clear()
  if (save) {
    try {
      localStorage.setItem(storage, target)
    } catch {}
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', target)
      history.replaceState(null, '', url)
    }
    window.dispatchEvent(new Event('study'))
  }
}
export function createLookup(groups) {
  const { exact, patterns } = makeTables(groups)
  return function lookup(text, language, depth = 0) {
    const k = normalize(text)
    const j = language === 'ja' ? 1 : 0
    const match = exact.get(k)?.[j]
    if (match) return match
    if (depth < 2 && k.length <= 240) {
      for (const { match, indices, pair } of patterns) {
        const found = match.exec(k)
        if (!found) continue
        const args = []
        let usable = true
        for (let a = 0; a < indices.length; a++) {
          const value = found[a + 1]
          args[indices[a]] = hasHan.test(value) ? lookup(value, language, depth + 1) : value
          if (!args[indices[a]]) usable = false
        }
        if (!usable) continue
        return pair[j].replace(/\{(\d+)\}/g, (_, i) => args[i] ?? '')
      }
    }
    if (depth === 0 && k.includes(' · '))
      return k
        .split(' · ')
        .map((part) => lookup(part, language, 1) ?? part)
        .join(' · ')
  }
}
export function t(value) {
  if (locale === 'zh-CN' || typeof value !== 'string' || !hasHan.test(value)) return value
  if (cache.has(value)) return cache.get(value)
  const translated = locale === 'zh-TW' ? traditional(value) : lookup(value, locale)
  const result =
    translated && locale !== 'zh-TW'
      ? value.slice(0, value.length - value.trimStart().length) +
        translated +
        value.slice(value.trimEnd().length)
      : (translated ?? value)
  if (cache.size > 12000) cache.clear()
  cache.set(value, result)
  return result
}
// Translate each datum before composing chart descriptions for assistive technology.
export function describe(...parts) {
  return parts
    .filter((x) => x !== '' && x != null)
    .map((item) =>
      Array.isArray(item)
        ? item.map((x) => t(String(x))).join(locale === 'en' ? ', ' : '、')
        : t(String(item)),
    )
    .join(' ')
    .trim()
}
export function sentences(...parts) {
  return parts
    .filter(Boolean)
    .map((item) => t(item).trim())
    .join(locale === 'en' ? '. ' : '。')
    .replace(/。+/gu, '。')
    .replace(/([.?!])\. /g, '$1 ')
}
export function chartLabel(frame) {
  return sentences(frame.title, ...frame.rows.map((r) => describe(r.label, r.cells)))
}
