import { useState } from 'react'
import Shell, { Dialog } from '../revit/Shell'
import PlanView from '../revit/PlanView'
import { Duct, Grids, H, Tag, W, Walls, lerp, tagW, useTween } from './plan'

// Stacks the selected tags into one clean column, ordered by their host's position so no leaders cross.
const els = [
  { id: 1, x: 450, y: 120, text: 'CHW-S Ø100', c: '#2f7fe0' },
  { id: 2, x: 480, y: 210, text: 'CHW-R Ø100', c: '#2f7fe0' },
  { id: 3, x: 510, y: 330, text: 'CND Ø50', c: '#16a34a' },
  { id: 4, x: 540, y: 160, text: 'LTHW-F Ø65', c: '#dc2626' },
  { id: 5, x: 570, y: 450, text: 'LTHW-R Ø65', c: '#dc2626' },
  { id: 6, x: 610, y: 260, text: 'SA 600×400', c: '#2f7fe0' },
  { id: 7, x: 610, y: 520, text: 'FCU-03', c: '#3a4250' }
]
const messy: Record<number, [number, number]> = { 1: [600, 330], 2: [560, 90], 3: [640, 160], 4: [420, 470], 5: [650, 400], 6: [430, 300], 7: [520, 560] }

export default function TagAlign() {
  const [edge, setEdge] = useState<'right' | 'left'>('right')
  const [gap, setGap] = useState(8)
  const [done, setDone] = useState<number | null>(null)
  const [dialog, setDialog] = useState(true)
  const t = useTween(done)
  const order = [...els].sort((a, b) => a.y - b.y)
  const pitch = 18 + gap * 1.6, top = 290 - (order.length - 1) * pitch / 2
  const target = (e: typeof els[0]) => { const k = order.indexOf(e); const y = top + k * pitch; return edge === 'right' ? [740, y] : [330 - tagW(e.text), y] }
  const pos = (e: typeof els[0]) => {
    const [mx, my] = messy[e.id]
    if (done === null) return [mx, my]
    const [tx, ty] = target(e); return [lerp(mx, tx, t), lerp(my, ty, t)]
  }
  const crossings = done === null ? 5 : 0
  return (
    <Shell active="tag-align" file="DG_Office_MEP.rvt" view="Floor Plan: Level 1 - MEP Coordination" onTool={() => setDialog(true)}
      propsTitle="Pipe Tags : BL_Pipe_Size" props={[['Tags', `${els.length} selected`], ['Leader Line', 'Yes'], ['Orientation', 'Horizontal']]}
      browser={[{ label: 'Views (all)', children: [{ label: 'Floor Plans', children: [{ label: 'Level 1 - MEP Coordination', on: true }] }] }, { label: 'Families', children: [{ label: 'Annotation Symbols' }, { label: 'Pipe Tags' }] }]}
      status="Wheel to zoom · drag to pan · double-click to zoom to fit" scale="1 : 50"
      dialog={dialog ? (
        <Dialog right title="Tag Align · BIMLABS" onClose={() => setDialog(false)}>
          <p className="rv-lbl">Selection <span>{els.length} tags</span></p>
          <div className="rv-checks"><label><input type="checkbox" defaultChecked />Pipes &amp; Ducts</label><label><input type="checkbox" defaultChecked />Equipment</label><label><input type="checkbox" defaultChecked />Linked</label></div>
          <div className="rv-row"><span className="rv-lbl">Align to</span><div className="rv-seg">{(['left', 'right'] as const).map(v => <button key={v} className={edge === v ? 'on' : ''} onClick={() => { setEdge(v); if (done !== null) setDone(Date.now()) }}>{v === 'left' ? 'Left edge' : 'Right edge'}</button>)}</div></div>
          <label className="rv-range">Gap between tags <b>{gap} mm</b><input type="range" min="2" max="14" step="1" value={gap} onChange={e => { setGap(+e.target.value); if (done !== null) setDone(Date.now()) }} /></label>
          <div className="rv-btns"><button className="rv-go" onClick={() => setDone(Date.now())}>Align Tags</button><button onClick={() => setDone(null)}>Reset</button></div>
          <div className="rv-out" aria-live="polite"><p>{done === null ? <>Tags scattered · <b>{crossings}</b> crossing leaders</> : <>✓ <b>{els.length}</b> tags aligned · 0 crossing leaders</>}</p></div>
        </Dialog>
      ) : <button className="rv-reopen right" onClick={() => setDialog(true)}>Open Tag Align</button>}>
      <PlanView w={W} h={H}>
        <Grids /><Walls />
        {[450, 480, 510, 540, 570].map((x, i) => <line key={x} x1={x} y1={60} x2={x} y2={560} stroke={['#2f7fe0', '#2f7fe0', '#16a34a', '#dc2626', '#dc2626'][i]} strokeWidth={3} />)}
        <Duct d={[[610, 60], [610, 470]]} w={20} color="#2f7fe0" />
        <rect x={585} y={505} width={50} height={30} fill="#fff" stroke="#3a4250" />
        {edge === 'right' && done !== null && <line x1={740} y1={top - 20} x2={740} y2={top + (els.length - 1) * pitch + 20} stroke="#0f8b74" strokeDasharray="4 3" opacity={t} />}
        {els.map(e => {
          const [x, y] = pos(e), tw = tagW(e.text), lx = edge === 'left' && done !== null ? x + tw : x
          return <g key={e.id}><line x1={e.x} y1={e.y} x2={lx} y2={y} stroke="#1f2733" strokeWidth={0.8} /><circle cx={e.x} cy={e.y} r={2.5} fill="#1f2733" /><Tag x={x} y={y} text={e.text} /></g>
        })}
      </PlanView>
    </Shell>
  )
}
