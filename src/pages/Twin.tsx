import { useState } from 'react'
import ModelViewer from '../components/ModelViewer'
import Reveal from '../components/Reveal'
import { healthColor, useSensors } from '../components/useSensors'
import { useConfig } from '../components/useConfig'

const flow = [
  ['Revit', 'Architecture, structure and MEP models with asset parameters'],
  ['Model Derivative', 'Each model translated to a streamable web viewable'],
  ['Node.js', 'Issues viewer tokens and streams sensor readings'],
  ['Machine learning', 'Isolation Forest for anomalies, XGBoost for fault severity'],
  ['React + APS Viewer', 'Colours every asset by its health inside the model']
]

export default function Twin() {
  const { data, source } = useSensors()
  const cfg = useConfig()
  const [active, setActive] = useState<string | null>(null)
  const pins = Object.fromEntries(data.map(r => [r.id, healthColor(r.health)]))
  const ids = cfg?.models.ktu?.sensorDbIds ?? {}
  const apsColors = Object.fromEntries(data.filter(r => ids[r.id]).map(r => [ids[r.id], healthColor(r.health)]))
  const avg = Math.round(data.reduce((s, r) => s + r.health, 0) / data.length)
  return (
    <section className="page">
      <div className="wrap">
        <h1 className="title">A building you can ask<br /><em>how it’s doing</em></h1>
        <p className="twin-intro">The proposed Translational Research Centre at APJ Abdul Kalam Technological University (KTU), Kerala: architecture, structure and MEP models federated in Autodesk Platform Services, with simulated HVAC readings, ready for live sensors, and machine-learning fault prediction.</p>
        <p className="title-fact">Three Revit models, one browser viewer, five sensor points you can click for their readings.</p>
      </div>
      <div className="wrap-wide twin">
        <div className="twin-view"><ModelViewer model="ktu" pins={pins} active={active} onPick={id => setActive(id || null)} apsColors={apsColors} /></div>
        <aside className="panel">
          <div className="panel-top">
            <div><small>Campus health</small><b style={{ color: healthColor(avg) }}>{avg}</b></div>
            <span className="src"><span className={source === 'live' ? 'dot live' : 'dot'} />{source === 'live' ? 'Live stream' : 'Simulated'}</span>
          </div>
          <ul className="assets">
            {data.map(r => (
              <li key={r.id}>
                <button className={active === r.id ? 'sel' : ''} onClick={() => setActive(r.id)}>
                  <span><b>{r.id}</b><small>{r.name}, {r.zone}</small></span>
                  <span className="num">{r.supply}°C<small>{r.airflow} cfm</small></span>
                  <span className="hb"><i style={{ width: r.health + '%', background: healthColor(r.health) }} /></span>
                  <small className="st" style={{ color: healthColor(r.health) }}>{r.health}, {r.status}</small>
                </button>
              </li>
            ))}
          </ul>
          <a className="btn" href="https://ktu-digital-twin-dashboard.onrender.com/" target="_blank" rel="noopener">Full dashboard ↗</a>
        </aside>
      </div>
      <div className="wrap section">
        <h2 className="sec-h">How it works</h2>
        <ol className="flow">
          {flow.map(([h, d], i) => <li key={h}><Reveal delay={i * 0.05}><span className="n">{String(i + 1)}</span><b>{h}</b><p>{d}</p></Reveal></li>)}
        </ol>
      </div>
    </section>
  )
}
