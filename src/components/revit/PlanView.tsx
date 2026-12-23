import { useEffect, useRef, useState, type ReactNode } from 'react'

// Revit-like 2D view: wheel to zoom at the cursor, drag to pan, double-click or "Zoom to fit" to reset.
export default function PlanView({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null)
  const [vb, setVb] = useState({ x: 0, y: 0, w, h })
  const drag = useRef<{ x: number; y: number; vb: typeof vb; moved: boolean } | null>(null)
  const fit = () => setVb({ x: 0, y: 0, w, h })
  useEffect(() => {
    const el = ref.current!
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      setVb(v => {
        const k = Math.min(Math.max(e.deltaY > 0 ? 1.15 : 1 / 1.15, w * 0.15 / v.w), w * 2 / v.w)
        const px = v.x + ((e.clientX - r.left) / r.width) * v.w, py = v.y + ((e.clientY - r.top) / r.height) * v.h
        return { x: px - (px - v.x) * k, y: py - (py - v.y) * k, w: v.w * k, h: v.h * k }
      })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [w])
  return (
    <div className="rv-plan">
      <svg ref={ref} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMid meet" onDoubleClick={fit}
        onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, vb, moved: false } }}
        onPointerMove={e => {
          const d = drag.current; if (!d) return
          const r = ref.current!.getBoundingClientRect(), s = Math.max(d.vb.w / r.width, d.vb.h / r.height)
          if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) { d.moved = true; (e.target as Element).setPointerCapture?.(e.pointerId) }
          if (d.moved) setVb({ ...d.vb, x: d.vb.x - (e.clientX - d.x) * s, y: d.vb.y - (e.clientY - d.y) * s })
        }}
        onPointerUp={() => { drag.current = null }}
        onClickCapture={e => { if (drag.current?.moved) e.stopPropagation() }}>
        <rect x={-w} y={-h} width={w * 3} height={h * 3} fill="#fff" />
        {children}
      </svg>
      <div className="rv-navbar">
        <button onClick={() => setVb(v => ({ x: v.x + v.w * 0.1, y: v.y + v.h * 0.1, w: v.w * 0.8, h: v.h * 0.8 }))} aria-label="Zoom in">＋</button>
        <button onClick={() => setVb(v => ({ x: v.x - v.w * 0.125, y: v.y - v.h * 0.125, w: v.w * 1.25, h: v.h * 1.25 }))} aria-label="Zoom out">－</button>
        <button onClick={fit} aria-label="Zoom to fit">⤢</button>
      </div>
    </div>
  )
}
