import { useRef, type ReactNode } from 'react'

// Pulls its child gently toward the pointer, like a magnet. Off for touch and reduced motion.
export default function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const el = useRef<HTMLSpanElement>(null)
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches || !el.current) return
    const r = el.current.getBoundingClientRect()
    el.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`
  }
  const leave = () => { if (el.current) el.current.style.transform = '' }
  return <span ref={el} className="magnetic" onPointerMove={move} onPointerLeave={leave}>{children}</span>
}
