import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { profile, projects } from '../data/content'

const base = import.meta.env.BASE_URL
const ease = [0.16, 1, 0.3, 1] as const
const doing = [
  { t: 'Revit add-ins in C# / .NET', c: '#d0905f' },
  { t: 'Dynamo & AI-assisted automation', c: '#6aa8ff' },
  { t: 'Digital twins on Autodesk Platform Services', c: '#b48cff' },
  { t: 'Machine learning for building data', c: '#ff8ab3' },
  { t: 'BIM automation training', c: '#ffc861' }
]

// Cinematic intro that plays once when the visitor reaches it: the word draws in as an outline and fills,
// the cut-out photo rises in front, then the name, summary card, badge and skills arrive in turn.
export default function AboutIntro() {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const still = useReducedMotion()
  const go = still || seen
  const t = (d: number) => (still ? { duration: 0 } : { duration: 0.9, delay: d, ease })
  const addins = projects.filter(p => p.kind.includes('add-in')).length
  // camera feel: pointer parallax (desktop) plus a slow scroll push-out
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 })
  const photoX = useTransform(sx, v => v * -14), photoY = useTransform(sy, v => v * -8)
  const wordX = useTransform(sx, v => v * 26), wordY = useTransform(sy, v => v * 12)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const lift = useTransform(scrollYProgress, [0, 1], [0, -90]), zoom = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const onMove = (e: React.PointerEvent) => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section ref={ref} className="ai-intro" aria-label="About Arjun Sankar S S" onPointerMove={onMove}>
      <div className="ai-glow" aria-hidden />
      <motion.div className="ai-word-w" style={{ x: wordX, y: wordY }}>
      <svg className="ai-word" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <defs>
          <linearGradient id="aiFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efc39d" /><stop offset="0.55" stopColor="#d0905f" /><stop offset="1" stopColor="#9a5a2e" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <motion.text x="600" y="215" textAnchor="middle" className="ai-word-t" textLength="1170" lengthAdjust="spacingAndGlyphs"
          initial={{ strokeDashoffset: 2600, fillOpacity: 0 }}
          animate={go ? { strokeDashoffset: 0, fillOpacity: 1 } : {}}
          transition={still ? { duration: 0 } : { strokeDashoffset: { duration: 2.2, ease: 'easeInOut' }, fillOpacity: { duration: 0.9, delay: 1.7 } }}>
          PORTFOLIO
        </motion.text>
      </svg>
      </motion.div>

      <motion.p className="ai-role l" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(1.6)}>BIM Developer</motion.p>
      <motion.p className="ai-role r" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(1.75)}>Digital Twin Engineer</motion.p>

      <motion.div className="ai-stage" style={{ x: photoX, y: photoY }}>
        <motion.div className="ai-cam" style={{ y: lift, scale: zoom }}>
          <motion.div className="ai-person" initial={{ opacity: 0, y: 90, scale: 1.12, filter: 'blur(10px) brightness(.4)' }}
            animate={go ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px) brightness(1)' } : {}}
            transition={still ? { duration: 0 } : { duration: 1.6, delay: 1.1, ease }}>
            <div className="ai-float">
              <img src={`${base}img/arjun-about.webp`} alt="Arjun Sankar S S" width="904" height="1500" />
              <i className="ai-rim" aria-hidden style={{ WebkitMaskImage: `url(${base}img/arjun-about.webp)`, maskImage: `url(${base}img/arjun-about.webp)` }} />
              <motion.i className="ai-sweep" aria-hidden style={{ WebkitMaskImage: `url(${base}img/arjun-about.webp)`, maskImage: `url(${base}img/arjun-about.webp)` }}
                initial={{ backgroundPositionX: '-120%' }} animate={go ? { backgroundPositionX: '220%' } : {}}
                transition={still ? { duration: 0 } : { duration: 1.8, delay: 2.4, ease: 'easeInOut' }} />
            </div>
          </motion.div>
          <motion.i className="ai-floor" aria-hidden initial={{ opacity: 0, scaleX: 0.4 }} animate={go ? { opacity: 1, scaleX: 1 } : {}} transition={t(1.6)} />
        </motion.div>
      </motion.div>
      <i className="ai-dust" aria-hidden />

      <div className="ai-left">
        <motion.p className="ai-hi" initial={{ opacity: 0, x: -20 }} animate={go ? { opacity: 1, x: 0 } : {}} transition={t(2.2)}>Hi, I am</motion.p>
        <motion.h2 className="ai-name" initial={{ opacity: 0, x: -30 }} animate={go ? { opacity: 1, x: 0 } : {}} transition={t(2.35)}>{profile.name}</motion.h2>
        <motion.div className="ai-card" initial={{ opacity: 0, y: 30 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(2.6)}>
          <b>Professional summary</b>
          <p>Civil engineer turned BIM developer. I build Revit add-ins, Dynamo and AI workflows, and digital twins that keep building data useful after handover, and I train teams to use them.</p>
        </motion.div>
      </div>

      <motion.div className="ai-badge" initial={{ opacity: 0, scale: 0.6 }} animate={go ? { opacity: 1, scale: 1 } : {}} transition={t(2.9)}>
        <b>{addins}</b><span>Revit add-ins<br />shipped</span>
      </motion.div>

      <ul className="ai-skills">
        {doing.map((d, i) => (
          <motion.li key={d.t} initial={{ opacity: 0, x: 24 }} animate={go ? { opacity: 1, x: 0 } : {}} transition={t(3.1 + i * 0.18)}>
            <i style={{ color: d.c }}>✦</i>
            <motion.span initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={go ? { clipPath: 'inset(0 0% 0 0)' } : {}}
              transition={still ? { duration: 0 } : { duration: 0.7, delay: 3.2 + i * 0.18, ease: 'linear' }}>{d.t}</motion.span>
          </motion.li>
        ))}
      </ul>
      <svg className="ai-curve" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden><path d="M0,120 C360,0 1080,0 1440,120 Z" /></svg>
    </section>
  )
}
