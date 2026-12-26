import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useState } from 'react'
import HeroSlider from '../components/HeroSlider'
import ModelViewer from '../components/ModelViewer'
import Cover from '../components/Cover'
import Reveal from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import Carousel from '../components/Carousel'
import Toolkit from '../components/Toolkit'
import Stage from '../components/Stage'
import CountUp from '../components/CountUp'
import Reviews from '../components/Reviews'
import { useSensors, healthColor } from '../components/useSensors'
import { companies, previous, profile, projects, services } from '../data/content'

const ease = [0.16, 1, 0.3, 1] as const
const base = import.meta.env.BASE_URL

const addins = projects.filter(p => p.kind.includes('add-in'))

export default function Home() {
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const fade = useTransform(scrollY, [0, 600], [1, still ? 1 : 0])
  const sink = useTransform(scrollY, [0, 600], [0, still ? 0 : 120])
  const { data } = useSensors()
  const [active, setActive] = useState<string | null>(null)
  const pins = Object.fromEntries(data.map(r => [r.id, healthColor(r.health)]))
  const sel = data.find(r => r.id === active)
  const up = (d: number) => (still ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 1, ease } })

  return (
    <>
      <HeroSlider />

      <div className="marquee" aria-hidden="true">
        <div className="mq-track">
          {[0, 1].map(n => <span key={n}>{['Revit API', 'Dynamo', 'C# / .NET', 'Autodesk Platform Services', 'Machine learning', 'Python', 'Navisworks', 'IFC / openBIM', 'Autodesk Tandem', 'React', 'Node.js'].map(t => <b key={t}>{t}<i>✦</i></b>)}</span>)}
        </div>
      </div>

      <section className="intro wrap">
        <Reveal className="intro-big">
          <p>Engineering teams spend thousands of hours on work a model could do for them. I build the tools that take that time back, and the platforms that keep building data <em>useful long after handover.</em></p>
        </Reveal>
        <Reveal className="intro-card" delay={0.1}>
          <img src={`${base}img/arjun-speaking.webp`} alt="Arjun Sankar SS speaking at NIT Calicut" width="1000" height="1333" loading="lazy" />
          <div>
            <b>{profile.name}</b>
            <span>{profile.role} at BIM Studio and BIMLABS Global</span>
            <Link to="/about" className="link">About me →</Link>
          </div>
        </Reveal>
      </section>

      <section className="wrap stats">
        {[
          [projects.filter(p => p.kind.includes('add-in')).length, '', 'Revit add-ins built and released'],
          [projects.filter(p => p.status?.startsWith('Delivered')).length, '', 'Add-ins delivered to an engineering client'],
          [6, '', 'Revit versions supported, 2022 to 2027'],
          [4, '', 'Universities and colleges trained']
        ].map(([n, s, l], i) => (
          <Reveal key={l as string} delay={i * 0.06} className="stat"><b><CountUp to={n as number} suffix={s as string} /></b><span>{l}</span></Reveal>
        ))}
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
          <h2>KTU’s Translational Research Centre, <em>as a working twin</em></h2>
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

      <section className="feature wrap section">
        <Reveal className="feature-head">
          <p className="label">Interactive 3D</p>
          <h2>Walk through a building, <em>right in the browser</em></h2>
        </Reveal>
        <Link to="/work/theater-study" className="app-launch">
          <Cover slug="theater-study" alt="Interactive study of the Steve Jobs Theater" />
          <span className="feature-cta">See the project</span>
        </Link>
        <div className="feature-facts">
          <Reveal><b>Five levels</b><span>Walk from the lobby to the stage, with working lifts and doors</span></Reveal>
          <Reveal delay={0.08}><b>Four views</b><span>Exterior, exploded, section cut and X-ray of one model</span></Reveal>
          <Reveal delay={0.16}><b>Live plans</b><span>Floor plans that show where you are as you move</span></Reveal>
        </div>
      </section>

      <section className="section selected">
        <div className="wrap sel-head">
          <Reveal><p className="label">AI &amp; BIM automation</p></Reveal>
          <Reveal><h2>Revit add-ins, <em>engineered for delivery</em></h2></Reveal>
        </div>
        <Carousel items={addins} />
        <div className="center"><Magnetic><Link to="/work" className="btn">All add-ins <sup>{addins.length}</sup></Link></Magnetic></div>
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

      <Reviews limit={6} />
      <div className="center rv-all"><Link to="/reviews" className="link">All reviews →</Link></div>

    </>
  )
}
