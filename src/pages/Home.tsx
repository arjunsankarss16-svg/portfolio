import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useState } from 'react'
import ModelViewer from '../components/ModelViewer'
import Reveal from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import WorkList from '../components/WorkList'
import { useSensors, healthColor } from '../components/useSensors'
import { employers, profile, projects, stats } from '../data/content'
import Stage from '../components/Stage'

const ease = [0.16, 1, 0.3, 1] as const

export default function Home() {
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 800], [0, still ? 0 : -120])
  const drift = useTransform(scrollY, [0, 800], [0, still ? 0 : 60])
  const { data } = useSensors()
  const [active, setActive] = useState<string | null>(null)
  const pins = Object.fromEntries(data.map(r => [r.id, healthColor(r.health)]))
  const sel = data.find(r => r.id === active)

  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <motion.div className="hero-top" initial={still ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8, ease }}>
          <p><span className="arrow">↘</span>Digital twin engineer<br />and Revit developer</p>
          <div className="right"><p>Revit API · Autodesk Platform Services<br />Predictive maintenance</p><div className="hero-badge"><span className="dot live" />Open to projects · Kerala, India</div></div>
        </motion.div>
        <motion.h1 style={{ y: drift }} className="hero-name">
          {['Arjun', 'Sankar SS'].map((w, i) => (
            <span key={w} className="mask"><motion.span initial={still ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.75 + i * 0.1, duration: 1.1, ease }}>{i === 1 ? <em>{w}</em> : w}</motion.span></span>
          ))}
        </motion.h1>
        <motion.img style={{ y: lift }} className="hero-photo" src={`${import.meta.env.BASE_URL}img/arjun-cutout.webp`} alt="Arjun Sankar SS" width="966" height="1021"
          initial={still ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 1.4, ease }} />
      </section>

      <section className="intro wrap">
        <Reveal className="intro-big">
          <p>I help engineering teams get more out of their building models. I write Revit tools that remove hours of repetitive work, and I build digital twins that tell facility teams what needs attention <em>before</em> it fails.</p>
        </Reveal>
        <Reveal className="intro-side" delay={0.1}>
          <p>Civil engineer with an M.Tech in Infrastructure Engineering and Management. Today at {profile.company}, building toward a practice of my own.</p>
          <Magnetic><Link to="/about" className="orb dark">About me</Link></Magnetic>
        </Reveal>
      </section>

      <section className="feature wrap">
        <Reveal className="feature-head">
          <p className="label">Featured · M.Tech thesis</p>
          <h2>The KTU Research Centre, <em>as a working twin</em></h2>
        </Reveal>
        <div className="feature-view">
          <ModelViewer model="ktu" pins={pins} active={active} onPick={id => setActive(id || null)} />
          <div className="readout">
            {sel ? <><b>{sel.id}</b><span>{sel.name} · {sel.zone}</span><span>{sel.supply}°C · {sel.airflow} cfm</span><strong style={{ color: healthColor(sel.health) }}>{sel.health} health · {sel.status}</strong></>
              : <><b>Five live sensors</b><span>Tap a coloured point on the model</span></>}
          </div>
        </div>
        <div className="feature-facts">
          <Reveal><b>3 Revit models</b><span>Architecture, structure and MEP, streamed together through Autodesk Platform Services</span></Reveal>
          <Reveal delay={0.08}><b>2 ML models</b><span>Isolation Forest flags anomalies, XGBoost scores fault severity</span></Reveal>
          <Reveal delay={0.16}><b>COBie out</b><span>Asset data exported in the format facility teams already use</span></Reveal>
        </div>
        <div className="center"><Magnetic><Link to="/twin" className="btn">Open the live twin</Link></Magnetic></div>
      </section>

      <section className="wrap section">
        <Reveal><p className="label">Recent work</p></Reveal>
        <WorkList items={projects.slice(0, 5)} />
        <div className="center"><Magnetic><Link to="/work" className="btn">All work <sup>{projects.length}</sup></Link></Magnetic></div>
      </section>

      <section className="section onstage">
        <div className="wrap"><Reveal><p className="label">On stage</p></Reveal></div>
        <div className="wrap onstage-head">
          <Reveal><h2>I teach what <em>I build.</em></h2></Reveal>
          <Reveal><p>Sessions on BIM, automation and AI for engineering students at NIT Calicut, NIT Warangal and colleges across Kerala.</p></Reveal>
        </div>
        <Stage />
        <div className="center"><Magnetic><Link to="/about" className="btn">All talks</Link></Magnetic></div>
      </section>

      <section className="wrap employers">
        <p className="label">Currently with</p>
        <div className="logos">
          {employers.map(e => <div key={e.name}><img src={import.meta.env.BASE_URL + e.logo} alt={e.name} loading="lazy" /><span>{e.role}</span></div>)}
        </div>
      </section>

      <section className="wrap stats">
        {stats.map((s, i) => <Reveal key={s.l} delay={i * 0.06} className="stat"><b>{s.n}</b><span>{s.l}</span></Reveal>)}
      </section>
    </>
  )
}
