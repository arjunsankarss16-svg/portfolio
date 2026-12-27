import { useEffect, useRef, useState } from 'react'

// Desktop-only cursor ring: follows the pointer with a little lag, grows over links and buttons,
// and shows a hint over the interactive demos. Hidden on touch screens and for reduced motion.
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'' | 'link' | 'drag' | 'plan'>('')
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setOn(true)
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as Element
      setMode(t.closest('.rv-plan') ? 'plan' : t.closest('.rv-view canvas, .viewer canvas, .cf-track') ? 'drag' : t.closest('a, button, input, label, [role=button]') ? 'link' : '')
    }
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; if (ring.current) ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; raf = requestAnimationFrame(loop) }
    addEventListener('pointermove', move); raf = requestAnimationFrame(loop)
    document.documentElement.classList.add('has-cursor')
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); document.documentElement.classList.remove('has-cursor') }
  }, [])
  if (!on) return null
  return <div ref={ring} className={`cursor ${mode}`} aria-hidden><span>{mode === 'drag' ? 'Drag' : mode === 'plan' ? 'Zoom and pan' : ''}</span></div>
}
