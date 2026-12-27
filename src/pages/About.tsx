import ToolLogo, { hasLogo } from '../components/ToolLogo'
import Reveal from '../components/Reveal'
import AboutIntro from '../components/AboutIntro'
import TalkGallery from '../components/TalkGallery'
import { companies, learning, skills, timeline } from '../data/content'

const base = import.meta.env.BASE_URL

export default function About() {
  return (
    <>
    <AboutIntro />
    <section className="page about-page">
      <div className="wrap">
        <h1 className="title">Civil engineer by training,<br /><em>software developer by trade</em></h1>
        <p className="title-fact">Eight Revit add-ins released in 2026, three delivered to an engineering client’s MEP team, and sessions at four colleges.</p>
      </div>
      <div className="wrap about">
        <Reveal className="about-photo"><img src={`${base}img/arjun-speaking.webp`} alt="Arjun Sankar S S speaking at NIT Calicut" width="1000" height="1333" loading="lazy" /></Reveal>
        <div className="about-text">
          <p className="lead-s">I’m a BIM developer working where building information modelling, software and AI meet.</p>
          <p>My background is civil and infrastructure engineering, with an M.Tech in Infrastructure Engineering and Management. That shapes how I build: a tool is only useful if it fits the way engineers and project teams already work.</p>
          <p>At <a className="ul" href={companies[0].url} target="_blank" rel="noopener">BIM Studio</a> I develop Revit add-ins, Dynamo workflows and AI-assisted automation for engineering clients. At its sister company <a className="ul" href={companies[1].url} target="_blank" rel="noopener">BIMLABS Global</a> I lead digital twin development and train students and professionals in BIM automation.</p>
          <p>The long-term goal is a practice dedicated to BIM automation and digital twins for the built environment.</p>
        </div>
      </div>
      <div className="wrap section">
        <h2 className="sec-h c-olive">Experience and education</h2>
        <ul className="rows">{timeline.map(t => (
          <li key={t.what}>
            <span>{t.when}</span>
            <b>{t.what}{t.now && <i className="now">Current</i>}</b>
            <small>{t.url ? <a className="ul" href={t.url} target="_blank" rel="noopener">{t.where}</a> : t.where}</small>
          </li>
        ))}</ul>
      </div>
      <div className="wrap section" id="speaking">
        <h2 className="sec-h c-plum">Speaking and training</h2>
        <TalkGallery />
      </div>
      <div className="wrap section">
        <h2 className="sec-h c-slate">Capabilities</h2>
        <div className="skills">
          {skills.map(s => <div key={s.h}><h3>{s.h}</h3><ul>{s.items.map(i => <li key={i}>{hasLogo(i) ? <ToolLogo name={i} size={22} /> : <i className="tl-gap" />}{i}</li>)}</ul></div>)}
        </div>
      </div>
      <div className="wrap section">
        <h2 className="sec-h c-bronze">Certifications and memberships</h2>
        <ul className="rows single">{learning.map(l => <li key={l}><b>{l}</b></li>)}</ul>
      </div>
    </section>
    </>
  )
}
