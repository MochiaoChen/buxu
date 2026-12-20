/** @jsxImportSource ./localized */
import { locale, languages, chooseLanguage } from './i18n'
import { Languages } from 'lucide-react'
import React, { useState, useRef, useEffect } from 'react'
import { Sun, Moon, Monitor, SunMoon, Check, X } from 'lucide-react'
const media = matchMedia('(prefers-color-scheme: dark)')
const settings = 'buxu.appearance'
const modes = [
  ['light', '浅色', Sun],
  ['dark', '深色', Moon],
  ['system', '跟随系统', Monitor],
]
const tones = [
  ['ocean', '潮汐', '#006bea'],
  ['ink', '石墨', '#b3b6c0'],
  ['iris', '鸢尾', '#aa98ff'],
  ['sand', '琥珀', '#e7b567'],
]
let temporary
function read() {
  if (temporary) return temporary
  try {
    return JSON.parse(localStorage.getItem(settings)) || {}
  } catch {
    return {}
  }
}
function apply() {
  const { mode = 'light', tone = 'ocean', size = 1 } = read(),
    el = document.documentElement
  el.dataset.mode = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode
  el.dataset.tone = tone
  el.dataset.size = size
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = el.dataset.mode === 'dark' ? '#141516' : '#ffffff'
  window.dispatchEvent(new Event('palette'))
}
apply()
media.addEventListener('change', apply)
window.addEventListener('storage', (e) => {
  if (e.key === settings) apply()
})
export function LanguageChoice({ compact = false, onFocus }) {
  const [busy, loading] = useState(false)
  const [failed, fail] = useState(false)
  async function language(event) {
    loading(true)
    fail(false)
    try {
      await chooseLanguage(event.target.value)
    } catch {
      fail(true)
    } finally {
      loading(false)
    }
  }
  return (
    <>
      <label
        className={compact ? 'quickLanguage ico' : 'languageChoice'}
        title={compact ? '语言' : undefined}
      >
        <Languages size={17} />
        {!compact && <span>语言</span>}
        <select onFocus={onFocus} aria-label="语言" value={locale} onChange={language} disabled={busy}>
          {Object.entries(languages).map(([id, name]) => (
            <option lang={id} key={id} value={id} translate="no">
              {name}
            </option>
          ))}
        </select>
      </label>
      {failed && <p role="alert">语言包加载失败，请重试。</p>}
    </>
  )
}
export default function Appearance({ wide = false }) {
  const dialog = useRef()
  const [, force] = useState(0)
  const { mode = 'light', tone = 'ocean', size = 1 } = read()
  const change = (patch) => {
    const value = { ...read(), ...patch }
    try {
      localStorage.setItem(settings, JSON.stringify(value))
      temporary = null
    } catch {
      temporary = value
    }
    apply()
    force((x) => x + 1)
  }
  useEffect(() => {
    const f = () => force((x) => x + 1)
    window.addEventListener('palette', f)
    return () => window.removeEventListener('palette', f)
  }, [])
  return (
    <>
      <button
        className={wide ? 'sideLink' : 'ico'}
        title="外观与字号"
        aria-label="外观与字号"
        onClick={() => dialog.current.showModal()}
      >
        <SunMoon />
        {wide && <span>外观与字号</span>}
      </button>
      <dialog
        ref={dialog}
        className="prefs"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className="flex between">
            <h2>外观与字号</h2>
            <button className="ico" aria-label="关闭外观" onClick={() => dialog.current.close()}>
              <X />
            </button>
          </div>
          <LanguageChoice />
          <h3>显示模式</h3>
          <div className="prefRow">
            {modes.map(([id, name, Icon]) => (
              <button key={id} aria-pressed={mode === id} onClick={() => change({ mode: id })}>
                <Icon />
                {name}
              </button>
            ))}
          </div>
          <h3>主题色</h3>
          <div className="swatches">
            {tones.map(([id, name, color]) => (
              <button key={id} aria-pressed={tone === id} onClick={() => change({ tone: id })}>
                <i style={{ background: color }}>{id === tone && <Check />}</i>
                {name}
              </button>
            ))}
          </div>
          <h3>讲解与代码字号</h3>
          <div className="prefRow">
            {['标准', '偏大', '大号'].map((label, i) => (
              <button
                key={i}
                aria-pressed={+size === i + 1}
                onClick={() => change({ size: i + 1 })}
                style={{ fontSize: 14 + i * 2 }}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="prefSample">每次向右滑动一格，移出最左边的数，再加上右边的新数。</p>
        </div>
      </dialog>
    </>
  )
}
