import { useState } from 'react'
import Reveal from '../components/Reveal'
import { families, familyAreas } from '../data/families'

const base = import.meta.env.BASE_URL

export default function Families() {
  const cats = ['All', ...Array.from(new Set(families.map(f => f.category)))]
  const [c, setC] = useState('All')
  const list = families.filter(f => c === 'All' || f.category === c)
  return (
    <section className="wrap page">
      <p className="label">Revit families</p>
      <h1 className="title">Parametric families,<br /><em>ready to download</em></h1>
      <p className="lead fam-lead">Content I build at BIM Studio and for my own projects: parametric, lightweight, with clean type catalogues and shared parameters. Preview each family, check the Revit version, and download the .rfa.</p>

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
                  <a className="btn pri fam-dl" href={base + f.file} download>Download .rfa{f.size ? ` · ${f.size}` : ''}</a>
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
