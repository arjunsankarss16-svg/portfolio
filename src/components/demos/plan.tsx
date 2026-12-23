import { useEffect, useState } from 'react'
// Shared 2D plan furniture for the annotation demos (units: px in a 1000 × 620 sheet, 40 px ≈ 1 m).
export const W = 1000, H = 620

export function Walls() {
  const wall = '#3a4250'
  return (
    <g stroke={wall} strokeWidth={6} fill="none">
      <rect x={40} y={40} width={920} height={540} />
      <path d="M380 40 V250 M380 330 V580 M680 40 V200 M680 280 V580 M40 300 H330 M430 300 H680 M680 300 H960" strokeWidth={4} />
      <g stroke="#9aa3b0" strokeWidth={1}>{[120, 200, 280].map(x => <line key={x} x1={x} y1={60} x2={x} y2={70} />)}</g>
    </g>
  )
}

export function Grids() {
  const xs = [40, 380, 680, 960], ys = [40, 300, 580]
  return (
    <g stroke="#b4bcc8" strokeDasharray="14 4 2 4" strokeWidth={1}>
      {xs.map((x, i) => <g key={x}><line x1={x} y1={10} x2={x} y2={610} /><circle cx={x} cy={14} r={11} fill="#fff" strokeDasharray="0" /><text x={x} y={18} textAnchor="middle" fontSize={11} fill="#4a5361" stroke="none">{i + 1}</text></g>)}
      {ys.map((y, i) => <g key={y}><line x1={10} y1={y} x2={990} y2={y} /><circle cx={14} cy={y} r={11} fill="#fff" strokeDasharray="0" /><text x={14} y={y + 4} textAnchor="middle" fontSize={11} fill="#4a5361" stroke="none">{'ABC'[i]}</text></g>)}
    </g>
  )
}

export function Duct({ d, w, color, fill = '#fff' }: { d: [number, number][]; w: number; color: string; fill?: string }) {
  const pts = d.map(p => p.join(',')).join(' ')
  return (
    <g>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="miter" strokeLinecap="square" />
      <polyline points={pts} fill="none" stroke={fill} strokeWidth={w - 3} strokeLinejoin="miter" strokeLinecap="square" />
    </g>
  )
}

export function Tag({ x, y, text, color = '#1f2733' }: { x: number; y: number; text: string; color?: string }) {
  const w = text.length * 6.6 + 12
  return (
    <g>
      <rect x={x} y={y - 9} width={w} height={18} fill="#fff" stroke={color} strokeWidth={1} />
      <text x={x + 6} y={y + 4} fontSize={11} fontFamily="Arial, sans-serif" fill={color}>{text}</text>
    </g>
  )
}
export const tagW = (t: string) => t.length * 6.6 + 12

// 0 → 1 over `ms` each time `key` changes; used to animate tags into place.
export function useTween(key: unknown, ms = 700) {
  const [t, setT] = useState(1)
  useEffect(() => {
    let raf = 0; const t0 = performance.now(); setT(0)
    const tick = (n: number) => { const k = Math.min(1, (n - t0) / ms); setT(1 - (1 - k) ** 3); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [key])
  return t
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
