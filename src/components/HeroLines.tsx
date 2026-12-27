import { useEffect, useRef } from 'react'

// The hero's structural grid. Each grid line is drawn as a polyline that
// bends away from the pointer like a drawing under a loupe, then settles
// back. Pointer-only: on touch and with reduced motion the grid stays straight.
const COLS = [0.14, 0.4, 0.66, 0.92]
const ROWS = [0.3, 0.72]
const STEPS = 48
const PUSH = 46
const SIGMA = 150

export default function HeroLines() {
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const el = svg.current
    if (!el) return
    const host = el.parentElement as HTMLElement
    const lines = Array.from(el.querySelectorAll<SVGPolylineElement>('polyline'))
    let w = 0, h = 0
    const target = { x: -9999, y: -9999 }
    const cur = { x: -9999, y: -9999, a: 0 }
    let goal = 0, raf = 0

    const draw = () => {
      const s2 = 2 * SIGMA * SIGMA
      lines.forEach((ln, k) => {
        const vertical = k < COLS.length
        const pos = vertical ? COLS[k] * w : ROWS[k - COLS.length] * h
        const len = vertical ? h : w
        let pts = ''
        for (let i = 0; i <= STEPS; i++) {
          const t = (i / STEPS) * len
          const px = vertical ? pos : t, py = vertical ? t : pos
          const dx = px - cur.x, dy = py - cur.y
          const f = cur.a * PUSH * Math.exp(-(dx * dx + dy * dy) / s2)
          const off = vertical ? Math.sign(dx || 1) * f : Math.sign(dy || 1) * f
          pts += vertical ? `${(pos + off).toFixed(1)},${t.toFixed(1)} ` : `${t.toFixed(1)},${(pos + off).toFixed(1)} `
        }
        ln.setAttribute('points', pts)
      })
    }
    const size = () => { w = host.clientWidth; h = host.clientHeight; el.setAttribute('viewBox', `0 0 ${w} ${h}`); draw() }
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.16
      cur.y += (target.y - cur.y) * 0.16
      cur.a += (goal - cur.a) * 0.08
      draw()
      raf = Math.abs(goal - cur.a) > 0.002 || Math.hypot(target.x - cur.x, target.y - cur.y) > 0.5 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || still) return
      const r = host.getBoundingClientRect()
      target.x = e.clientX - r.left; target.y = e.clientY - r.top
      if (cur.a < 0.01) { cur.x = target.x; cur.y = target.y }
      goal = 1; kick()
    }
    const leave = () => { goal = 0; kick() }
    const ro = new ResizeObserver(size)
    ro.observe(host); size()
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => { ro.disconnect(); cancelAnimationFrame(raf); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave) }
  }, [])

  return (
    <svg ref={svg} className="hs-grid" aria-hidden="true">
      {[...COLS, ...ROWS].map((_, k) => <polyline key={k} style={{ animationDelay: `${0.15 + k * 0.08}s` }} />)}
    </svg>
  )
}
