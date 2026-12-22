import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { families, familyAreas, models, type Family } from '../data/families'
import { profile } from '../data/content'

const base = import.meta.env.BASE_URL
const FamilyPreview = lazy(() => import('../components/FamilyPreview'))
const Lock = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>

const request = (f: Family) => `mailto:${profile.email}?subject=${encodeURIComponent(`Family request: ${f.name}`)}&body=${encodeURIComponent(`Hi Arjun,\n\nI'd like to use the ${f.name} family (Revit ${f.revit}).\n\nName:\nCompany:\nProject / intended use:\n\nThanks`)}`

export default function Modelling() {
  const cats = ['All', ...Array.from(new Set(families.map(f => f.category)))]
  const [c, setC] = useState('All')
  const list = families.filter(f => c === 'All' || f.category === c)
  const [open, setOpen] = useState<Family | null>(null)
  const [shot, setShot] = useState<[number, number] | null>(null)
  useEffect(() => {
    if (!open && shot === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(null); setShot(null) }
      if (shot && e.key === 'ArrowRight') step(1)
      if (shot && e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open, shot])
  const step = (d: number) => setShot(v => v && [v[0], (v[1] + d + models[v[0]].images.length) % models[v[0]].images.length])
  const action = (f: Family) => f.access === 'free' && f.file
    ? <a className="btn pri fam-dl" href={base + f.file} download>Download{f.size ? ` · ${f.size}` : ''}</a>
    : <a className="btn fam-dl" href={request(f)}><Lock /> Request access</a>
  const thumb = (f: Family, live = false) => f.model || f.shape
    ? <Suspense fallback={null}><FamilyPreview shape={f.shape} model={f.model && base + f.model} interactive={live} /></Suspense>
    : f.preview ? <img src={base + f.preview} alt={`${f.name} preview`} loading="lazy" /> : <span>RFA</span>
  return (
    <section className="wrap page">
      <p className="label">BIM modelling &amp; family creation</p>
      <h1 className="title">Models and families,<br /><em>built to standard</em></h1>
      <p className="lead fam-lead">Revit models developed from drawings to coordinated, data-rich BIM, and the parametric families behind them: lightweight, with clean type catalogues and shared parameters.</p>

      <div className="mdl">
        <h2 className="mdl-h">BIM models</h2>
        <div className="renders-grid">
          {models.map((m, i) => (
            <Reveal key={m.title} delay={(i % 3) * 0.06}>
              <figure>
                <button className="shot" onClick={() => setShot([i, 0])}>
                  <img src={base + m.cover} alt={m.title} loading="lazy" />
                  {m.images.length > 1 && <i className="shot-n">{m.images.length} images</i>}
                </button>
                <figcaption>{m.title}<small>{m.caption}</small>{m.link && <Link className="shot-link" to={m.link}>Case study →</Link>}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>

      <h2 className="mdl-h">Revit families</h2>

      {families.length > 0 ? (
        <>
          {cats.length > 2 && <div className="chips fam-chips">{cats.map(x => <button key={x} className={c === x ? 'on' : ''} onClick={() => setC(x)}>{x}</button>)}</div>}
          <div className="fam-grid">
            {list.map((f, i) => (
              <Reveal key={f.slug} delay={(i % 3) * 0.06} className="fam">
                <button className="fam-img" onClick={() => setOpen(f)} aria-label={`Preview ${f.name}`}>
                  {thumb(f)}
                  {f.access === 'request' && <i className="fam-lock"><Lock /> Preview only</i>}
                  <em className="fam-view">Preview</em>
                </button>
                <div className="fam-body">
                  <small>{f.category} · Revit {f.revit}</small>
                  <h3>{f.name}</h3>
                  {f.code && <code className="fam-code">{f.code}.rfa</code>}
                  <p>{f.summary}</p>
                  {f.params && <ul>{f.params.map(p => <li key={p}>{p}</li>)}</ul>}
                  {action(f)}
                  <span className={`fam-acc ${f.access}`}>{f.access === 'free' ? 'Free download' : 'On request'}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="fam-note">Families marked <Lock /> can be previewed by anyone; the file is shared after you request access.</p>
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
      {shot && (() => {
        const m = models[shot[0]], img = m.images[shot[1]]
        return (
          <div className="fam-modal shot-box" onClick={() => setShot(null)}>
            <img src={base + img.src} alt={`${m.title}, ${img.caption}`} onClick={e => { e.stopPropagation(); step(1) }} />
            <p>{m.title} · {img.caption} {m.images.length > 1 && <span>{shot[1] + 1} / {m.images.length}</span>}</p>
            {m.images.length > 1 && <>
              <button className="shot-nav prev" onClick={e => { e.stopPropagation(); step(-1) }} aria-label="Previous">‹</button>
              <button className="shot-nav next" onClick={e => { e.stopPropagation(); step(1) }} aria-label="Next">›</button>
            </>}
            <button className="fam-x" onClick={() => setShot(null)} aria-label="Close">×</button>
          </div>
        )
      })()}
      {open && (
        <div className="fam-modal" onClick={() => setOpen(null)}>
          <div className="fam-box" onClick={e => e.stopPropagation()}>
            <div className="fam-3d">{thumb(open, true)}<small>{open.shape && !open.model ? 'Illustrative 3D preview · drag to rotate' : 'Drag to rotate'}</small></div>
            <div className="fam-body">
              <small>{open.category} · Revit {open.revit}</small>
              <h3>{open.name}</h3>
              {open.code && <code className="fam-code">{open.code}.rfa</code>}
              <p>{open.summary}</p>
              {open.params && <ul>{open.params.map(p => <li key={p}>{p}</li>)}</ul>}
              {action(open)}
              <span className={`fam-acc ${open.access}`}>{open.access === 'free' ? 'Free download' : 'On request'}</span>
            </div>
            <button className="fam-x" onClick={() => setOpen(null)} aria-label="Close">×</button>
          </div>
        </div>
      )}
    </section>
  )
}
