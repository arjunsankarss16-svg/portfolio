import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useCallback, useState } from 'react'
import HeroVideo from '../components/HeroVideo'
import ModelViewer from '../components/ModelViewer'
import Reveal from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import Carousel from '../components/Carousel'
import Toolkit from '../components/Toolkit'
import Stage from '../components/Stage'
import { useSensors, healthColor } from '../components/useSensors'
import { companies, previous, profile, projects, services } from '../data/content'

const ease = [0.16, 1, 0.3, 1] as const
const base = import.meta.env.BASE_URL

export default function Home() {
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const fade = useTransform(scrollY, [0, 600], [1, still ? 1 : 0])
  const sink = useTransform(scrollY, [0, 600], [0, still ? 0 : 120])
  const { data } = useSensors()
  const [active, setActive] = useState<string | null>(null)
  const pins = Object.fromEntries(data.map(r => [r.id, healthColor(r.health)]))
  const sel = data.find(r => r.id === active)
  const [shown, setShown] = useState(false)
  const onReveal = useCallback(() => setShown(true), [])
  const up = (d: number) => (still ? {} : { initial: { opacity: 0, y: 24, filter: 'blur(8px)' }, animate: shown ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined, transition: { delay: d, duration: 1, ease } })

  return (
    <>
      <section className="hero">
        <HeroVideo onReveal={onReveal} />
        <div className="hero-veil" aria-hidden="true" />
        <motion.div className="hero-copy" style={{ opacity: fade, y: sink }}>
          <motion.p className="eyebrow" {...up(0)}><span className="dot live" />{profile.role} · {profile.focus}</motion.p>
          <h1 className="hero-name">
            {['Arjun', 'Sankar SS'].map((w, i) => (
              <span key={w} className="mask"><motion.span initial={still ? false : { y: '110%', opacity: 0 }} animate={shown ? { y: 0, opacity: 1 } : undefined} transition={{ delay: 0.15 + i * 0.12, duration: 1.1, ease }}>{i === 1 ? <em>{w}</em> : w}</motion.span></span>
            ))}
          </h1>
          <motion.p className="hero-lead" {...up(0.45)}>{profile.intro}</motion.p>
          <motion.div className="hero-cta" {...up(0.6)}>
            <Link to="/work" className="btn pri">View selected work</Link>
            <Link to="/contact" className="btn">Start a conversation</Link>
          </motion.div>
        </motion.div>
        <motion.div className="hero-foot" {...up(0.75)}>
          <div className="hero-co">
            <small>Currently with</small>
            {companies.map(c => <a key={c.name} href={c.url} target="_blank" rel="noopener">{c.name} <span>↗</span></a>)}
          </div>
          <div className="hero-note"><small>Based in</small>{profile.location}</div>
          <span className="scroll-cue" aria-hidden="true">Scroll</span>
        </motion.div>
      </section>

      <section className="intro wrap">
        <Reveal className="intro-big">
          <p>Engineering teams spend thousands of hours on work a model could do for them. I build the tools that take that time back, and the platforms that keep building data <em>useful long after handover.</em></p>
        </Reveal>
        <Reveal className="intro-card" delay={0.1}>
          <img src={`${base}img/arjun-portrait.webp`} alt="Arjun Sankar SS" width="1000" height="1333" loading="lazy" />
          <div>
            <b>{profile.name}</b>
            <span>{profile.role} at BIM Studio and BIMLABS Global</span>
            <Link to="/about" className="link">About me →</Link>
          </div>
        </Reveal>
      </section>

      <section className="wrap section services">
        <Reveal><p className="label">What I do</p></Reveal>
        <div className="svc-grid">
          {services.map((s, i) => (
            <Reveal key={s.h} delay={i * 0.06} className="svc">
              <span className="svc-n">{s.n}</span>
              <h3>{s.h}</h3>
              <p>{s.d}</p>
              <ul>{s.tags.map(t => <li key={t}>{t}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="feature wrap">
        <Reveal className="feature-head">
          <p className="label">Featured · Digital twin</p>
          <h2>The KTU Research Centre, <em>as a working twin</em></h2>
        </Reveal>
        <div className="feature-view">
          <ModelViewer model="ktu" pins={pins} active={active} onPick={id => setActive(id || null)} />
          <div className="readout">
            {sel ? <><b>{sel.id}</b><span>{sel.name} · {sel.zone}</span><span>{sel.supply}°C · {sel.airflow} cfm</span><strong style={{ color: healthColor(sel.health) }}>{sel.health} health · {sel.status}</strong></>
              : <><b>Five live sensors</b><span>Select a point on the model</span></>}
          </div>
        </div>
        <div className="feature-facts">
          <Reveal><b>Federated models</b><span>Architecture, structure and MEP streamed together through Autodesk Platform Services</span></Reveal>
          <Reveal delay={0.08}><b>Predictive</b><span>Isolation Forest flags anomalies; XGBoost scores fault severity</span></Reveal>
          <Reveal delay={0.16}><b>COBie out</b><span>Asset data exported in the format facility teams already use</span></Reveal>
        </div>
        <div className="center"><Magnetic><Link to="/twin" className="btn">Open the live twin</Link></Magnetic></div>
      </section>

      <section className="section selected">
        <div className="wrap sel-head">
          <Reveal><p className="label">Selected work</p></Reveal>
          <Reveal><h2>Tools in <em>production,</em> not prototypes</h2></Reveal>
        </div>
        <Carousel items={projects} />
        <div className="center"><Magnetic><Link to="/work" className="btn">All projects <sup>{projects.length}</sup></Link></Magnetic></div>
      </section>

      <section className="wrap section toolkit">
        <div className="tk-copy">
          <Reveal><p className="label">Toolkit</p></Reveal>
          <Reveal><h2>The stack behind <em>the work</em></h2></Reveal>
          <Reveal><p>Autodesk’s platform for modelling and data, .NET for desktop automation, Python for machine learning, and React with Node.js for the web.</p></Reveal>
        </div>
        <Toolkit />
      </section>

      <section className="wrap section experience">
        <Reveal><p className="label">Experience</p></Reveal>
        <div className="co-grid">
          {companies.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.08}>
              <a className="co" href={c.url} target="_blank" rel="noopener">
                <div className="co-logo"><img src={base + c.logo} alt={c.name} loading="lazy" /></div>
                <div className="co-body">
                  <small>{c.since} – present</small>
                  <h3>{c.role}</h3>
                  <p>{c.body}</p>
                  <span className="co-link">{c.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} ↗</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <a className="co co-prev" href={previous.url} target="_blank" rel="noopener">
            <div className="co-logo round"><img src={base + previous.logo} alt={previous.short} loading="lazy" /></div>
            <div className="co-body">
              <small>Previously · {previous.when}</small>
              <h3>{previous.role}</h3>
              <p>{previous.name}. {previous.body}</p>
              <span className="co-link">kiifb.org ↗</span>
            </div>
          </a>
        </Reveal>
        <Reveal><p className="co-note">BIM Studio and BIMLABS Global are sister companies under common ownership: BIM Studio delivers automation and AI for engineering clients, and BIMLABS Global leads training and digital twin work.</p></Reveal>
      </section>

      <section className="section onstage">
        <div className="wrap"><Reveal><p className="label">Speaking and training</p></Reveal></div>
        <div className="wrap onstage-head">
          <Reveal><h2>Training the next <em>BIM professionals</em></h2></Reveal>
          <Reveal><p>Guest sessions and workshops on BIM, automation and AI at NIT Calicut and engineering colleges across Kerala.</p></Reveal>
        </div>
        <Stage />
        <div className="center"><Magnetic><Link to="/about" className="btn">All sessions</Link></Magnetic></div>
      </section>

    </>
  )
}
