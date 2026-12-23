import { useState } from 'react'
import Shell, { Dialog } from '../revit/Shell'
import PlanView from '../revit/PlanView'
import { Duct, Grids, H, Tag, W, Walls, tagW, useTween } from './plan'

// Tags every element in the view, testing candidate positions and keeping the first one that clashes with nothing.
type El = { id: string; x: number; y: number; text: string; cat: 'pipe' | 'equip' | 'spot' }
const els: El[] = [
  { id: 'a', x: 200, y: 120, text: 'EA 450×300', cat: 'pipe' }, { id: 'b', x: 300, y: 200, text: 'CHW-S Ø100', cat: 'pipe' },
  { id: 'c', x: 300, y: 240, text: 'CHW-R Ø100', cat: 'pipe' }, { id: 'd', x: 520, y: 140, text: 'FCU-01', cat: 'equip' },
  { id: 'e', x: 800, y: 140, text: 'FCU-02', cat: 'equip' }, { id: 'f', x: 560, y: 360, text: 'SA 600×400', cat: 'pipe' },
  { id: 'g', x: 200, y: 450, text: 'CND Ø50', cat: 'pipe' }, { id: 'h', x: 820, y: 470, text: 'RAD-02', cat: 'equip' },
  { id: 'i', x: 470, y: 470, text: '+3.250 m', cat: 'spot' }, { id: 'j', x: 640, y: 230, text: '+2.950 m', cat: 'spot' },
  { id: 'k', x: 120, y: 360, text: 'SAD-01', cat: 'equip' }
]
const obstacles = [[60, 350, 880, 22], [60, 190, 600, 8], [60, 230, 600, 8], [190, 60, 20, 120]] // ducts and pipes (x, y, w, h)
const cands = [[18, -22], [18, 22], [-18, -22], [-18, 22], [26, 0], [-26, 0], [0, -34], [0, 34], [40, -40], [-40, 40]]

function solve(list: El[], clear: number) {
  const boxes: number[][] = obstacles.map(o => [...o])
  const hit = (b: number[]) => boxes.some(o => b[0] < o[0] + o[2] + clear && b[0] + b[2] + clear > o[0] && b[1] < o[1] + o[3] + clear && b[1] + b[3] + clear > o[1])
  return list.map(e => {
    const w = tagW(e.text)
    for (const [dx, dy] of cands) {
      const x = dx < 0 ? e.x + dx - w : e.x + dx, y = e.y + dy, b = [x, y - 9, w, 18]
      if (!hit(b)) { boxes.push(b); return { e, x, y } }
    }
    const b = [e.x + 18, e.y - 31, w, 18]; boxes.push(b); return { e, x: e.x + 18, y: e.y - 22 }
  })
}

export default function SmartAnnotate() {
  const [cats, setCats] = useState(['pipe', 'equip', 'spot'])
  const [clear, setClear] = useState(12)
  const [done, setDone] = useState<number | null>(null)
  const [dialog, setDialog] = useState(true)
  const t = useTween(done, 500)
  const list = els.filter(e => cats.includes(e.cat))
  const placed = done === null ? [] : solve(list, clear / 3)
  const flip = (c: string) => { setCats(v => v.includes(c) ? v.filter(x => x !== c) : [...v, c]); setDone(null) }
  return (
    <Shell active="smart-annotate" file="DG_Office_MEP.rvt" view="Floor Plan: Level 1 - MEP Annotation" onTool={() => setDialog(true)}
      propsTitle="Floor Plan" props={[['View Scale', '1 : 50'], ['Tags in view', done === null ? '0' : `${placed.length}`], ['Annotation Crop', 'On']]}
      browser={[{ label: 'Views (all)', children: [{ label: 'Floor Plans', children: [{ label: 'Level 1 - MEP Annotation', on: true }] }] }, { label: 'Families', children: [{ label: 'Pipe Tags' }, { label: 'Mechanical Equipment Tags' }, { label: 'Spot Elevations' }] }]}
      status="Wheel to zoom · drag to pan · double-click to zoom to fit" scale="1 : 50"
      dialog={dialog ? (
        <Dialog right title="Smart Annotate · BIMLABS" onClose={() => setDialog(false)}>
          <p className="rv-lbl">Annotate</p>
          <div className="rv-checks">{([['pipe', 'Pipes & Ducts'], ['equip', 'Equipment'], ['spot', 'Spot Elevations']] as const).map(([k, l]) => <label key={k}><input type="checkbox" checked={cats.includes(k)} onChange={() => flip(k)} />{l}</label>)}</div>
          <label className="rv-range">Clearance <b>{clear} mm</b><input type="range" min="4" max="20" step="1" value={clear} onChange={e => { setClear(+e.target.value); if (done !== null) setDone(Date.now()) }} /></label>
          <div className="rv-btns"><button className="rv-go" disabled={!list.length} onClick={() => setDone(Date.now())}>Annotate View</button><button onClick={() => setDone(null)}>Reset</button></div>
          {done !== null && <div className="rv-out" aria-live="polite"><p>✓ <b>{placed.length}</b> tags placed · 0 clashes</p></div>}
        </Dialog>
      ) : <button className="rv-reopen right" onClick={() => setDialog(true)}>Open Smart Annotate</button>}>
      <PlanView w={W} h={H}>
        <Grids /><Walls />
        <Duct d={[[60, 361], [940, 361]]} w={22} color="#2f7fe0" />
        <line x1={60} y1={194} x2={660} y2={194} stroke="#2f7fe0" strokeWidth={3} /><line x1={60} y1={234} x2={660} y2={234} stroke="#2f7fe0" strokeWidth={3} strokeDasharray="10 4" />
        <Duct d={[[200, 60], [200, 180]]} w={20} color="#7c3aed" />
        <line x1={60} y1={450} x2={380} y2={450} stroke="#16a34a" strokeWidth={2.5} />
        {[[495, 125], [775, 125]].map(([x, y]) => <rect key={x} x={x} y={y} width={50} height={30} fill="#fff" stroke="#3a4250" />)}
        <rect x={790} y={460} width={60} height={18} fill="#fff" stroke="#dc2626" /><rect x={100} y={345} width={40} height={30} fill="#fff" stroke="#2f7fe0" />
        {placed.map(({ e, x, y }) => (
          <g key={e.id} opacity={t}>
            {e.cat === 'spot'
              ? <><path d={`M${e.x} ${e.y} l-5 -8 h10 z`} fill="#1f2733" /><line x1={e.x} y1={e.y} x2={x < e.x ? x + tagW(e.text) : x} y2={y} stroke="#1f2733" strokeWidth={0.8} /><text x={x + 4} y={y + 4} fontSize={11} fill="#1f2733">{e.text}</text></>
              : <><line x1={e.x} y1={e.y} x2={x < e.x ? x + tagW(e.text) : x} y2={y} stroke="#1f2733" strokeWidth={0.8} /><circle cx={e.x} cy={e.y} r={2.2} fill="#1f2733" /><Tag x={x} y={y} text={e.text} /></>}
          </g>
        ))}
      </PlanView>
    </Shell>
  )
}
