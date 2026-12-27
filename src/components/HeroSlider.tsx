import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/content'

const base = import.meta.env.BASE_URL
const ease = [0.16, 1, 0.3, 1] as const
const DURATION = 6500

const slides = [
  { area: 'AI & BIM automation', title: 'Dynamo graphs, C# add-ins and machine learning that take the repetitive work off engineering teams.', img: 'addin', to: '/work', cta: 'View projects' },
  { area: 'Digital twins', title: 'Buildings that report back: live sensor data on the federated BIM model.', img: 'twin', to: '/twin', cta: 'Open the KTU twin' },
  { area: 'Modelling & families', title: 'Coordinated Revit models and parametric families built to each project’s standards.', img: 'automation', to: '/modelling', cta: 'Models and families' },
  { area: 'Training', title: 'Training the next generation of BIM professionals.', img: 'training', to: '/about', cta: 'Talks and workshops' }
]

// Full-bleed front page: one slide per area, with a slow zoom on the image,
// words rising into place, and numbered tabs with a progress line.
export default function HeroSlider() {
  const still = useReducedMotion()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const { scrollY } = useScroll()
  const drift = useTransform(scrollY, [0, 800], [0, still ? 0 : 160])
  const fade = useTransform(scrollY, [0, 500], [1, still ? 1 : 0])

  useEffect(() => {
    if (still || paused) return
    const t = window.setTimeout(() => setI(n => (n + 1) % slides.length), DURATION)
    return () => window.clearTimeout(t)
  }, [i, still, paused])

  const s = slides[i]
  return (
    <section className="hs" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <motion.div className="hs-bg" style={{ y: drift }} aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img key={s.img} src={`${base}img/hero/${s.img}.webp`} alt=""
            initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: still ? 1 : 1.02 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.2 }, scale: { duration: DURATION / 1000 + 1.5, ease: 'linear' } }} />
        </AnimatePresence>
      </motion.div>
      <div className="hs-veil" aria-hidden="true" />
      <svg className="hs-grid" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        {[140, 400, 660, 920].map((x, k) => (
          <motion.line key={`v${x}`} x1={x} x2={x} y1="0" y2="1000" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.15 + k * 0.08, ease }} />
        ))}
        {[300, 720].map((y, k) => (
          <motion.line key={`h${y}`} x1="0" x2="1000" y1={y} y2={y} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.4 + k * 0.1, ease }} />
        ))}
      </svg>
      <div className="hs-bubbles" aria-hidden="true">
        {['A', 'B', 'C', 'D'].map((t, k) => <motion.i key={t} style={{ left: `${[14, 40, 66, 92][k]}%` }} initial={still ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 + k * 0.08, duration: 0.5, ease }}>{t}</motion.i>)}
        {['1', '2'].map((t, k) => <motion.i key={t} className="r" style={{ top: `${[30, 72][k]}%` }} initial={still ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + k * 0.08, duration: 0.5, ease }}>{t}</motion.i>)}
      </div>

      <motion.div className="hs-copy" style={{ opacity: fade }}>
        <motion.p className="hs-eyebrow" initial={still ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.9, ease }}>
          <span className="hs-line" />{profile.role}
        </motion.p>
        <h1 className="hs-name">
          {['Arjun', 'Sankar SS'].map((w, k) => (
            <span key={w} className="mask"><motion.span initial={still ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.6 + k * 0.12, duration: 1.1, ease }}>{w}</motion.span></span>
          ))}
        </h1>
        <motion.div className="hs-dim" aria-hidden="true" initial={still ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.1, duration: 1, ease }}><span>BIM · Revit API · Digital twins</span></motion.div>
        <AnimatePresence mode="wait">
          <motion.div key={i} className="hs-slide" aria-live="polite">
            <motion.span className="hs-area" initial={still ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.6, ease }}>
              {s.area}
            </motion.span>
            <p className="hs-title">
              {s.title.split(' ').map((w, k) => (
                <span key={k} className="mask"><motion.span initial={still ? false : { y: '110%' }} animate={{ y: 0 }} exit={{ y: '-110%', transition: { duration: 0.3, delay: k * 0.01 } }}
                  transition={{ duration: 0.8, delay: 0.1 + k * 0.03, ease }}>{w}</motion.span></span>
              ))}
            </p>
            <motion.div className="hs-cta" initial={still ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.45, duration: 0.8, ease }}>
              <Link to={s.to} className="hs-btn">{s.cta}</Link>
              <Link to="/contact" className="hs-btn ghost">Start a conversation</Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="hs-tabs" role="tablist" aria-label="Areas">
        {slides.map((x, k) => (
          <button key={x.area} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            <small>0{k + 1}</small>{x.area}
            <i>{k === i && !still && <motion.b key={`${i}-${paused}`} initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0.02 : 1 }} transition={{ duration: paused ? 0.3 : DURATION / 1000, ease: 'linear' }} />}</i>
          </button>
        ))}
      </div>
    </section>
  )
}
