import { useState } from 'react'
import { Link } from 'react-router-dom'
import WorkList from '../components/WorkList'
import Cover from '../components/Cover'
import { projects } from '../data/content'

const filters: [string, (k: string) => boolean][] = [
  ['All', () => true],
  ['BIM automation', k => k.includes('add-in')],
  ['Digital twins', k => k.includes('APS') || k.includes('BIM modelling')],
  ['Infrastructure', k => k.includes('Infrastructure')]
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
    </section>
  )
}
