import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import Stage from '../components/Stage'
import { EdHero, EdAutomation, EdTwin, EdCraft } from '../components/Editorial'
import { companies, previous } from '../data/content'

const base = import.meta.env.BASE_URL

export default function Home() {
  return (
    <>
      <EdHero />
      <EdAutomation />
      <EdTwin />
      <EdCraft />

      <section className="wrap section experience">
        <h2 className="sec-h c-olive">Experience</h2>
        <div className="co-grid">
          {companies.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.08}>
              <a className="co" href={c.url} target="_blank" rel="noopener">
                <div className="co-logo"><img src={base + c.logo} alt={c.name} loading="lazy" /></div>
                <div className="co-body">
                  <small>{c.since} – present</small>
                  <h3>{c.role}</h3>
                  <p>{c.body}</p>
                  <span className="co-link">{c.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <a className="co co-prev" href={previous.url} target="_blank" rel="noopener">
            <div className="co-logo round"><img src={base + previous.logo} alt={previous.short} loading="lazy" /></div>
            <div className="co-body">
              <small>Previously, {previous.when}</small>
              <h3>{previous.role}</h3>
              <p>{previous.name}. {previous.body}</p>
              <span className="co-link">kiifb.org</span>
            </div>
          </a>
        </Reveal>
        <Reveal><p className="co-note">BIM Studio and BIMLABS Global are sister companies under common ownership: BIM Studio delivers automation and AI for engineering clients, and BIMLABS Global leads training and digital twin work.</p></Reveal>
      </section>

      <section className="section onstage">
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
