import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

const base = import.meta.env.BASE_URL
const chips = [
  { t: 'Revit API', x: '6%', y: '22%', d: 0 }, { t: 'Dynamo', x: '74%', y: '14%', d: 1.2 },
  { t: 'Autodesk Platform Services', x: '-4%', y: '62%', d: 0.6 }, { t: 'Machine learning', x: '70%', y: '56%', d: 1.8 }
]

// Cinematic portrait: cut-out photo with rim light, rotating survey rings,
// a scan line and floating tool chips. Follows the pointer gently.
export default function HeroPortrait() {
  const still = useReducedMotion()
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 })
  const px = useTransform(sx, v => v * 18), py = useTransform(sy, v => v * 12)
  const bx = useTransform(sx, v => v * -30), by = useTransform(sy, v => v * -20)
  useEffect(() => {
    if (still) return
    const f = (e: PointerEvent) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }
    addEventListener('pointermove', f); return () => removeEventListener('pointermove', f)
  }, [still, mx, my])
  return (
    <div className="hp" aria-hidden="true">
      <motion.div className="hp-back" style={{ x: bx, y: by }}>
        <div className="hp-glow" />
        <svg className="hp-rings" viewBox="0 0 600 600">
          <circle cx="300" cy="300" r="290" />
          <circle cx="300" cy="300" r="230" strokeDasharray="2 10" />
          <circle cx="300" cy="300" r="170" />
          <path d="M300 0v40M300 560v40M0 300h40M560 300h40" />
        </svg>
      </motion.div>
      <motion.img className="hp-img" style={{ x: px, y: py }} src={`${base}img/arjun-hero.webp`} alt="" width="592" height="1254"
        initial={still ? false : { opacity: 0, y: 40, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.4, duration: 1.6, ease: [0.16, 1, 0.3, 1] }} />
      <div className="hp-scan" />
      {chips.map(c => (
        <motion.span key={c.t} className="hp-chip" style={{ left: c.x, top: c.y }}
          initial={still ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + c.d * 0.25, duration: 0.8 }}>
          <i />{c.t}
        </motion.span>
      ))}
    </div>
  )
}
