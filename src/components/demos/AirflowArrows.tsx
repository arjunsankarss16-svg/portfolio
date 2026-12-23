import { useState } from 'react'
import Shell, { Dialog } from '../revit/Shell'
import PlanView from '../revit/PlanView'
import { Duct, Grids, H, W, Walls } from './plan'

// Walks each duct system from its source and drops direction arrows along every segment at the chosen spacing.
type Sys = 'supply' | 'return' | 'exhaust'
const nets: { sys: Sys; label: string; color: string; w: number; segs: [number, number][][] }[] = [
  { sys: 'supply', label: 'Supply Air', color: '#2f7fe0', w: 22, segs: [[[110, 150], [860, 150]], [[250, 150], [250, 250]], [[520, 150], [520, 250]], [[800, 150], [800, 240]]] },
  { sys: 'return', label: 'Return Air', color: '#c2410c', w: 18, segs: [[[860, 420], [110, 420]], [[300, 500], [300, 420]], [[560, 500], [560, 420]], [[820, 500], [820, 420]]] },
  { sys: 'exhaust', label: 'Exhaust Air', color: '#7c3aed', w: 14, segs: [[[900, 230], [900, 360], [960, 360]]] }
]

function arrows(seg: [number, number][], step: number) {
  const out: { x: number; y: number; a: number }[] = []
  for (let i = 0; i < seg.length - 1; i++) {
    const [a, b] = [seg[i], seg[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
    const n = Math.max(1, Math.floor((L - 30) / step))
    for (let j = 0; j < n; j++) { const t = (30 + j * step + (L - 30 - (n - 1) * step) / 2 - 15) / L; out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: ang }) }
  }
  return out
}

export default function AirflowArrows() {
  const [on, setOn] = useState<Sys[]>(['supply', 'return', 'exhaust'])
  const [spacing, setSpacing] = useState(3)
  const [style, setStyle] = useState<'chevron' | 'standard'>('chevron')
  const [placed, setPlaced] = useState<number | null>(null)
  const [dialog, setDialog] = useState(true)
  const step = spacing * 40
  const list = placed === null ? [] : nets.filter(n => on.includes(n.sys)).flatMap(n => n.segs.flatMap(s => arrows(s, step).map(a => ({ ...a, c: n.color }))))
  const flip = (s: Sys) => { setOn(v => v.includes(s) ? v.filter(x => x !== s) : [...v, s]); setPlaced(null) }
  return (
    <Shell active="airflow-arrows" file="DG_Office_MEP.rvt" view="Floor Plan: Level 1 - HVAC" onTool={() => setDialog(true)}
      propsTitle="Floor Plan" props={[['View Scale', '1 : 100'], ['Discipline', 'Mechanical'], ['Detail Level', 'Medium'], ['View Template', 'BL_HVAC_Plan']]}
      browser={[{ label: 'Views (all)', children: [{ label: 'Floor Plans', children: [{ label: 'Level 1 - HVAC', on: true }, { label: 'Level 1 - Plumbing' }] }] }, { label: 'Families', children: [{ label: 'BIMLABS_Airflow_Arrow' }] }]}
      status="Wheel to zoom · drag to pan · double-click to zoom to fit"
      dialog={dialog ? (
        <Dialog right title="Airflow Arrows · BIMLABS" onClose={() => setDialog(false)}>
          <p className="rv-lbl">Systems</p>
          <div className="rv-checks">{nets.map(n => <label key={n.sys}><input type="checkbox" checked={on.includes(n.sys)} onChange={() => flip(n.sys)} /><i className="rv-sw" style={{ background: n.color }} />{n.label}</label>)}</div>
          <label className="rv-range">Arrow spacing <b>{spacing.toFixed(1)} m</b><input type="range" min="2" max="6" step="0.5" value={spacing} onChange={e => { setSpacing(+e.target.value); setPlaced(null) }} /></label>
          <div className="rv-row"><span className="rv-lbl">Style</span><div className="rv-seg">{(['chevron', 'standard'] as const).map(s => <button key={s} className={style === s ? 'on' : ''} onClick={() => setStyle(s)}>{s === 'chevron' ? 'Chevron' : 'Standard'}</button>)}</div></div>
          <div className="rv-btns"><button className="rv-go" disabled={!on.length} onClick={() => setPlaced(Date.now())}>Place Arrows</button><button onClick={() => setPlaced(null)}>Reset</button></div>
          {placed !== null && <div className="rv-out" aria-live="polite"><p>✓ <b>{list.length}</b> airflow arrows placed</p>{nets.filter(n => on.includes(n.sys)).map(n => <div key={n.sys}><span>{n.label}</span><span>{n.segs.flatMap(s => arrows(s, step)).length}</span></div>)}</div>}
        </Dialog>
      ) : <button className="rv-reopen right" onClick={() => setDialog(true)}>Open Airflow Arrows</button>}>
      <PlanView w={W} h={H}>
        <Grids /><Walls />
        <rect x={60} y={120} width={50} height={60} fill="#fff" stroke="#3a4250" strokeWidth={1.5} /><text x={85} y={156} fontSize={11} textAnchor="middle" fill="#3a4250">AHU</text>
        {nets.map(n => n.segs.map((s, i) => <Duct key={n.sys + i} d={s} w={n.w} color={n.color} />))}
        {[250, 520, 800].map(x => <g key={x}><rect x={x - 16} y={250} width={32} height={32} fill="#fff" stroke="#2f7fe0" /><path d={`M${x - 16} 250 L${x + 16} 282 M${x + 16} 250 L${x - 16} 282`} stroke="#2f7fe0" strokeWidth={0.8} /></g>)}
        {[300, 560, 820].map(x => <rect key={x} x={x - 18} y={500} width={36} height={22} fill="#fff" stroke="#c2410c" />)}
        {list.map((a, i) => (
          <g key={`${placed}-${i}`} transform={`translate(${a.x} ${a.y}) rotate(${a.a})`} className="rv-pop" style={{ animationDelay: `${i * 25}ms` }}>
            {style === 'chevron' ? <path d="M-6 -6 L2 0 L-6 6 M0 -6 L8 0 L0 6" fill="none" stroke={a.c} strokeWidth={2} /> : <path d="M-9 0 H5 M1 -5 L8 0 L1 5 Z" fill={a.c} stroke={a.c} strokeWidth={1.6} />}
          </g>
        ))}
      </PlanView>
    </Shell>
  )
}
