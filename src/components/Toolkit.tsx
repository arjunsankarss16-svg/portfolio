import { useRef } from 'react'
import { toolkit } from '../data/content'
import ToolLogo, { hasLogo } from './ToolLogo'

// Floating glass tiles on a glowing plinth. The whole set tilts toward the pointer.
export default function Toolkit() {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${22 - y * 14}deg`); el.style.setProperty('--ry', `${x * 22}deg`)
  }
  const reset = () => { ref.current?.style.setProperty('--rx', '22deg'); ref.current?.style.setProperty('--ry', '0deg') }
  return (
    <div className="tk" ref={ref} onPointerMove={move} onPointerLeave={reset}>
      <div className="tk-stage">
        <div className="tk-grid">
          {toolkit.map((t, i) => (
            <div key={t.n} className="tk-tile" style={{ animationDelay: `${(i % 4) * -0.7 - Math.floor(i / 4) * 0.4}s` }}>
              <b>{hasLogo(t.n) ? <ToolLogo name={t.n} size={44} /> : t.k}</b><span>{t.n}</span>
            </div>
          ))}
        </div>
        <div className="tk-plinth" aria-hidden="true" />
      </div>
    </div>
  )
}
