import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'
import { profile, projects } from '../data/content'

const base = import.meta.env.BASE_URL
const ease = [0.16, 1, 0.3, 1] as const
const doing = [
  { t: 'Revit add-ins in C# / .NET', c: '#35c9a8' },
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

  return (
    <section ref={ref} className="ai-intro" aria-label="About Arjun Sankar SS">
      <div className="ai-glow" aria-hidden />
      <svg className="ai-word" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <defs>
          <linearGradient id="aiFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7ff0d2" /><stop offset="0.55" stopColor="#35c9a8" /><stop offset="1" stopColor="#0f8b74" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <motion.text x="600" y="215" textAnchor="middle" className="ai-word-t" textLength="1170" lengthAdjust="spacingAndGlyphs"
          initial={{ strokeDashoffset: 2600, fillOpacity: 0 }}
          animate={go ? { strokeDashoffset: 0, fillOpacity: 1 } : {}}
          transition={still ? { duration: 0 } : { strokeDashoffset: { duration: 2.2, ease: 'easeInOut' }, fillOpacity: { duration: 0.9, delay: 1.7 } }}>
          PORTFOLIO
        </motion.text>
      </svg>

      <motion.p className="ai-role l" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(1.6)}>BIM Developer</motion.p>
      <motion.p className="ai-role r" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(1.75)}>Digital Twin Engineer</motion.p>

      <motion.img className="ai-photo" src={`${base}img/arjun-cutout.webp`} alt="Arjun Sankar SS" width="966" height="1021"
        initial={{ opacity: 0, y: 80, scale: 0.96 }} animate={go ? { opacity: 1, y: 0, scale: 1 } : {}} transition={t(1.2)} />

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
