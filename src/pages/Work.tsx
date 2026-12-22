import { useState } from 'react'
import { Link } from 'react-router-dom'
import WorkList from '../components/WorkList'
import Cover from '../components/Cover'
import { inDevelopment, projects } from '../data/content'
import { renders } from '../data/families'

const filters: [string, (k: string) => boolean][] = [
  ['All', () => true],
  ['BIM automation', k => k.includes('add-in')],
  ['Digital twins', k => k.includes('APS')],
  ['BIM modelling', k => k.includes('BIM modelling')]
]

export default function Work() {
  const [f, setF] = useState(0)
  const [grid, setGrid] = useState(false)
  const list = projects.filter(p => filters[f][1](p.kind))
  return (
    <section className="wrap page">
      <p className="label">Work</p>
      <h1 className="title">Automation, twins and<br /><em>the engineering</em> behind them</h1>
      <div className="toolbar">
        <div className="chips">
          {filters.map(([l], i) => <button key={l} className={f === i ? 'on' : ''} onClick={() => setF(i)}>{l}{f === i && <sup>{list.length}</sup>}</button>)}
        </div>
        <div className="chips">
          <button className={!grid ? 'on' : ''} onClick={() => setGrid(false)} aria-label="List view">List</button>
          <button className={grid ? 'on' : ''} onClick={() => setGrid(true)} aria-label="Grid view">Grid</button>
        </div>
      </div>
      {grid ? (
        <div className="grid">
          {list.map(p => (
            <Link key={p.slug} to={`/work/${p.slug}`} className="tile">
              <div className="tile-art"><Cover slug={p.slug} alt={p.title} /></div>
              <h3>{p.title}</h3>
              <p>{p.kind} · {p.year}</p>
            </Link>
          ))}
        </div>
      ) : <WorkList items={list} />}
      <div className="suite">
        <p className="label">Revit plugin suite · at a glance</p>
        <div className="suite-t" role="table">
          <div className="suite-r h" role="row"><span>Plugin</span><span>Area</span><span>Version</span><span>Revit</span><span>Status</span></div>
          {projects.filter(p => p.version).map(p => (
            <Link key={p.slug} to={`/work/${p.slug}`} className="suite-r" role="row">
              <b>{p.title}</b><span>{p.area}</span><span>{p.version}</span><span>{p.revit}</span>
              <span className={p.status?.startsWith('Delivered') ? 'st d' : 'st'}>{p.status}</span>
            </Link>
          ))}
        </div>
        <p className="suite-dev"><small>In development</small>{inDevelopment.map(n => <span key={n}>{n}</span>)}</p>
      </div>
      <div className="renders">
        <p className="label">BIM modelling &amp; visualisation</p>
        <div className="renders-head">
          <h2>Revit models and <em>renders</em></h2>
          <p>Architectural and structural Revit models, developed from drawings to coordinated, data-rich BIM, with renders for design reviews. <Link to="/families">Families I build →</Link></p>
        </div>
        <div className="renders-grid">
          {renders.length ? renders.map(r => (
            <figure key={r.src}><img src={import.meta.env.BASE_URL + r.src} alt={r.title} loading="lazy" /><figcaption>{r.title}{r.caption && <small>{r.caption}</small>}</figcaption></figure>
          )) : [0, 1, 2].map(n => <figure key={n} className="ghost"><span>Render coming soon</span></figure>)}
        </div>
      </div>
    </section>
  )
}
