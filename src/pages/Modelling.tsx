import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { families, familyAreas, models, type Family } from '../data/families'
import { profile } from '../data/content'

const base = import.meta.env.BASE_URL

const request = (f: Family) => `mailto:${profile.email}?subject=${encodeURIComponent(`Family request: ${f.name}`)}&body=${encodeURIComponent(`Hi Arjun,\n\nI'd like to use the ${f.name} family (Revit ${f.revit}).\n\nName:\nCompany:\nProject / intended use:\n\nThanks`)}`

export default function Modelling() {
  const cats = ['All', ...Array.from(new Set(families.map(f => f.category)))]
  const [c, setC] = useState('All')
  const list = families.filter(f => c === 'All' || f.category === c)
  return (
    <section className="wrap page">
      <p className="label">BIM modelling &amp; family creation</p>
      <h1 className="title">Models and families,<br /><em>built to standard</em></h1>
      <p className="lead fam-lead">Revit models developed from drawings to coordinated, data-rich BIM, and the parametric families behind them: lightweight, with clean type catalogues and shared parameters.</p>

      <div className="mdl">
        <h2 className="mdl-h">BIM models</h2>
        <div className="renders-grid">
          {models.map(m => {
            const body = <><img src={base + m.src} alt={m.title} loading="lazy" /><figcaption>{m.title}{m.caption && <small>{m.caption}</small>}</figcaption></>
            return <figure key={m.src}>{m.link ? <Link to={m.link}>{body}</Link> : body}</figure>
          })}
          {models.length < 3 && Array.from({ length: 3 - models.length }, (_, n) => <figure key={n} className="ghost"><span>More models and renders soon</span></figure>)}
        </div>
      </div>

      <h2 className="mdl-h">Revit families</h2>

      {families.length > 0 ? (
        <>
          {cats.length > 2 && <div className="chips fam-chips">{cats.map(x => <button key={x} className={c === x ? 'on' : ''} onClick={() => setC(x)}>{x}</button>)}</div>}
          <div className="fam-grid">
            {list.map((f, i) => (
              <Reveal key={f.slug} delay={(i % 3) * 0.06} className="fam">
                <div className="fam-img">{f.preview ? <img src={base + f.preview} alt={`${f.name} preview`} loading="lazy" /> : <span>RFA</span>}</div>
                <div className="fam-body">
                  <small>{f.category} · Revit {f.revit}</small>
                  <h3>{f.name}</h3>
                  <p>{f.summary}</p>
                  {f.params && <ul>{f.params.map(p => <li key={p}>{p}</li>)}</ul>}
                  {f.access === 'free' && f.file
                    ? <a className="btn pri fam-dl" href={base + f.file} download>Download{f.size ? ` · ${f.size}` : ''}</a>
                    : <a className="btn fam-dl" href={request(f)}>Request access</a>}
                  <span className={`fam-acc ${f.access}`}>{f.access === 'free' ? 'Free download' : 'On request'}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </>
      ) : (
        <div className="fam-empty">
          <p className="fam-soon"><span className="dot live" />First families are being prepared and will appear here soon.</p>
          <div className="fam-grid">
            {familyAreas.map((a, i) => (
              <Reveal key={a.name} delay={i * 0.06} className="fam ghost">
                <div className="fam-img"><span>RFA</span></div>
                <div className="fam-body"><small>Coming soon</small><h3>{a.name}</h3><p>{a.note}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
