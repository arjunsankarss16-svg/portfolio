import { useState } from 'react'
import { Link } from 'react-router-dom'
import WorkList from '../components/WorkList'
import Cover from '../components/Cover'
import { inDevelopment, projects } from '../data/content'

// Work shows AI & BIM automation only; digital twins and modelling have their own pages.
const addins = projects.filter(p => p.kind.includes('add-in'))
const filters: [string, (k: string) => boolean][] = [
  ['All add-ins', () => true],
  ['MEP & HVAC', k => /MEP|HVAC/.test(k)],
  ['Annotation', k => k.includes('Annotation')],
  ['Model audit', k => k.includes('Model audit')]
]

export default function Work() {
  const [f, setF] = useState(0)
  const [grid, setGrid] = useState(false)
  const list = addins.filter(p => filters[f][1](p.kind))
  return (
    <section className="wrap page">
      <h1 className="title">Revit add-ins,<br /><em>engineered for delivery</em></h1>
      <p className="title-fact">Hanger Manager places and sizes the supports along every duct, pipe and tray in a view in one run, at the spacing the project spec sets.</p>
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
              <p>{p.kind}, {p.year}</p>
            </Link>
          ))}
        </div>
      ) : <WorkList items={list} />}
      <div className="suite">
        <h2 className="sec-h">The plugin suite at a glance</h2>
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
    </section>
  )
}
