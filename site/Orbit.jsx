/** @jsxImportSource ./localized */
import React, { useEffect, useRef, useState } from 'react'
import { Play, Pause, ArrowUpRight, X, Info } from 'lucide-react'
const TAU = Math.PI * 2,
  N = 180
const mod = (x) => ((x % N) + N) % N
// One point per residue. Interpolating the endpoints animates the transition
// between two integer multiplication maps, not a fractional modular product.
const pt = (x, r = 167) => [
  220 + Math.cos((TAU * x) / N - Math.PI / 2) * r,
  185 + Math.sin((TAU * x) / N - Math.PI / 2) * r,
]
const smooth = (x) => x * x * (3 - 2 * x)
export default function Orbit() {
  const canvas = useRef(),
    info = useRef()
  const reduced = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [play, PlaySet] = useState(!reduced.current),
    [k, K] = useState(2)
  const anim = useRef({ t: 0, from: 2, to: 2, h: 0, pin: null })
  useEffect(() => {
    const a = anim.current
    a.from = a.to
    a.to = k
    a.h = reduced.current ? 1 : 0
  }, [k])
  useEffect(() => {
    const c = canvas.current,
      ctx = c.getContext('2d'),
      a = anim.current
    let id,
      last = 0,
      inView = true,
      palette
    function colors() {
      let css = getComputedStyle(document.documentElement)
      palette = ['--spot', '--gold', '--mutedLine', '--ink'].map((p) => css.getPropertyValue(p).trim())
      if (!id) id = requestAnimationFrame(paint)
    }
    function paint(now) {
      id = 0
      if (!inView) return
      if (last && now - last < 30) {
        id = requestAnimationFrame(paint)
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (play && a.pin == null) a.t += dt
      if (a.h < 1) a.h = Math.min(1, a.h + dt * 1.45)
      const scale = (Math.min(2.5, devicePixelRatio || 1) * c.clientWidth) / 440
      if (c.width !== Math.round(440 * scale)) {
        c.width = Math.round(440 * scale)
        c.height = Math.round(372 * scale)
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, 440, 372)
      const [blue, gold, grey, white] = palette
      const dark = document.documentElement.dataset.mode === 'dark'
      const arc = (p, r, color, alpha = 1) => {
        ctx.globalAlpha = alpha
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(...p, r, 0, TAU)
        ctx.fill()
      }
      const line = (p, q, w, color, alpha = 1) => {
        ctx.globalAlpha = alpha
        ctx.strokeStyle = color
        ctx.lineWidth = w
        ctx.beginPath()
        ctx.moveTo(...p)
        ctx.lineTo(...q)
        ctx.stroke()
      }
      const curr = a.pin ?? (a.t * 12 + 11) % N
      const output = (j) => {
        const x = pt(j * a.from),
          y = pt(j * a.to),
          h = smooth(a.h)
        return [x[0] + h * (y[0] - x[0]), x[1] + h * (y[1] - x[1])]
      }
      for (let i = 0; i < N; i++) {
        const z = mod(curr - i) / N
        const b = 0.25 + 0.75 * Math.pow(1 - z, 3)
        line(pt(i), output(i), 0.85, blue, (dark ? 0.21 : 0.18) + 0.56 * b)
        if (i % 3 === 0) line(pt(i, 172), pt(i, i % 15 === 0 ? 180 : 175), 0.85, grey, 0.92)
        arc(pt(i), i % 5 === 0 ? 1.35 : 0.8, blue, 0.8)
      }
      // A highlighted chord follows successive points around the circle.
      const i = Math.floor(curr),
        x = curr - i,
        s = i + smooth(Math.min(1, x * 1.5))
      line(pt(s), output(s), 1.65, gold)
      for (let p of [pt(s), output(s)]) {
        arc(p, 10, gold, 0.12)
        arc(p, 4, gold)
        arc(p, 1.75, white)
      }
      ctx.globalAlpha = 1
      if ((play && a.pin == null) || a.h < 1) id = requestAnimationFrame(paint)
    }
    function position(e) {
      const box = c.getBoundingClientRect()
      a.pin = Math.round(
        mod(
          (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) / TAU +
            0.25) *
            N,
        ),
      )
      if (!id) id = requestAnimationFrame(paint)
    }
    function resume() {
      a.pin = null
      if (!id) id = requestAnimationFrame(paint)
    }
    const obs = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      if (inView && !id) id = requestAnimationFrame(paint)
    })
    const ro = new ResizeObserver(colors)
    ro.observe(c)
    obs.observe(c)
    colors()
    c.addEventListener('pointermove', position)
    c.addEventListener('pointerleave', resume)
    window.addEventListener('palette', colors)
    return () => {
      ro.disconnect()
      obs.disconnect()
      cancelAnimationFrame(id)
      c.removeEventListener('pointermove', position)
      c.removeEventListener('pointerleave', resume)
      window.removeEventListener('palette', colors)
    }
  }, [play, k])
  return (
    <div className="orbit">
      <canvas ref={canvas} aria-label={'圆周上从每个点 i 连到 ' + k + 'i 除以 180 的余数'} />
      <div className="orbitTools">
        <button
          className="ico"
          aria-label={play ? '暂停圆周动画' : '继续圆周动画'}
          onClick={() => PlaySet(!play)}
        >
          {play ? <Pause /> : <Play />}
        </button>
        <button className="formula" onClick={() => K(k === 5 ? 2 : k + 1)} title="改变倍数">
          i ↦ <b>{k}</b>i <small>mod 180</small>
        </button>
        <button className="ico" aria-label="这个图形是怎么来的" onClick={() => info.current.showModal()}>
          <Info />
        </button>
      </div>
      <dialog ref={info} className="prefs">
        <div>
          <div className="flex between">
            <h2>一条乘法规则，180 条直线</h2>
            <button className="ico" aria-label="关闭说明" onClick={() => info.current.close()}>
              <X />
            </button>
          </div>
          <p>
            在圆周上从 0 到 179 依次标点。从每个点出发，把它的编号乘以 {k}，再除以 180
            取余数。用直线把出发点和余数对应的点连起来。
          </p>
          <p>
            例如从 97 出发，会走到 ({k} × 97) % 180 = {mod(k * 97)}。超过一圈后，余数会把位置带回圆上。
          </p>
          <p>点击图下的公式改变倍数。试着预测，弧线围出的形状会怎样变化？</p>
          <a href="#p/231/learn" className="textLink" onClick={() => info.current.close()}>
            用余数模拟环形报数 <ArrowUpRight />
          </a>
        </div>
      </dialog>
    </div>
  )
}
