import Reveal from '../components/Reveal'
import { learning, skills, talks, timeline } from '../data/content'

export default function About() {
  return (
    <section className="page">
      <div className="wrap">
        <h1 className="title">Civil engineer who<br /><em>learned to code</em></h1>
      </div>
      <div className="wrap about">
        <Reveal className="about-photo"><img src={`${import.meta.env.BASE_URL}img/arjun-portrait.webp`} alt="Arjun Sankar SS" width="1000" height="1333" loading="lazy" /></Reveal>
        <div className="about-text">
          <p className="lead-s">I started with roads, soil and concrete. Somewhere between corridor models in Civil 3D and my M.Tech thesis, I noticed the most useful thing on a project was the model, and that almost nobody used it after handover.</p>
          <p>So I learned the Revit API, Autodesk Platform Services and enough machine learning to keep models working: tools that remove repetitive modelling, and twins that tell facility teams what needs attention before it fails.</p>
          <p>I work at BIMLABS Global in Thiruvananthapuram, building Revit add-ins for MEP engineering clients, contributing to digital twin platforms and training students and professionals. In a few years I want to run my own practice doing exactly this.</p>
        </div>
      </div>
      <div className="wrap cols">
        <div>
          <p className="label">Path</p>
          <ul className="rows">{timeline.map(t => <li key={t.what}><span>{t.when}</span><b>{t.what}</b><small>{t.where}</small></li>)}</ul>
        </div>
        <div>
          <p className="label">Speaking and training</p>
          <ul className="rows">{talks.map(t => <li key={t.where + t.what}><span>{t.when}</span><b>{t.what}</b><small>{t.where}</small></li>)}</ul>
        </div>
      </div>
      <div className="wrap section">
        <p className="label">Toolkit</p>
        <div className="skills">
          {skills.map(s => <div key={s.h}><h3>{s.h}</h3><ul>{s.items.map(i => <li key={i}>{i}</li>)}</ul></div>)}
        </div>
      </div>
      <div className="wrap section">
        <p className="label">Learning and memberships</p>
        <ul className="rows single">{learning.map(l => <li key={l}><b>{l}</b></li>)}</ul>
      </div>
    </section>
  )
}
