import { Canvas } from '@react-three/fiber'
import { Edges, GizmoHelper, GizmoViewcube, OrbitControls } from '@react-three/drei'
import { useRef, useState } from 'react'
import Shell, { Dialog } from '../revit/Shell'

// Finds where ducts, pipes and trays cross walls or the slab and places a sized opening or sleeve at each crossing.
type Kind = 'duct' | 'pipe' | 'tray'
type Svc = { id: string; label: string; kind: Kind; w: number; h: number; y: number; z: number; color: string }
const WALLS = [-3, 2.5] // wall centre-lines (x), 0.25 m thick, spanning z -3..5
const T = 0.25, H = 3.6
const svcs: Svc[] = [
  { id: 'd1', label: 'Supply Air duct 600×400', kind: 'duct', w: 0.6, h: 0.4, y: 2.9, z: -1.6, color: '#9fc3e6' },
  { id: 'd2', label: 'Round duct Ø400', kind: 'pipe', w: 0.4, h: 0.4, y: 2.95, z: -0.4, color: '#c9a3d6' },
  { id: 'p1', label: 'Chilled Water Ø100', kind: 'pipe', w: 0.11, h: 0.11, y: 3.1, z: 0.7, color: '#5f8fd6' },
  { id: 'p2', label: 'Domestic Water Ø50', kind: 'pipe', w: 0.06, h: 0.06, y: 3.2, z: 1.4, color: '#6dbb8c' },
  { id: 't1', label: 'Cable tray 300 W', kind: 'tray', w: 0.3, h: 0.1, y: 3.15, z: 2.4, color: '#c8b59a' }
]
const riser = { id: 'r1', label: 'Riser Ø150', w: 0.16, x: 5.2, z: 3.6, color: '#5f8fd6' }

type Opening = { x: number; y: number; z: number; w: number; h: number; round: boolean; floor?: boolean }

function Body({ s }: { s: Svc }) {
  const L = 13, x = -0.5
  if (s.kind === 'pipe') return <mesh position={[x, s.y, s.z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[s.w / 2, s.w / 2, L, 24]} /><meshStandardMaterial color={s.color} /></mesh>
  return <mesh position={[x, s.y, s.z]}><boxGeometry args={[L, s.h, s.w]} /><meshStandardMaterial color={s.color} /><Edges color="#6b7686" /></mesh>
}

function Open({ o }: { o: Opening }) {
  const c = '#0f8b74'
  if (o.floor) return (
    <mesh position={[o.x, o.y, o.z]}><cylinderGeometry args={[o.w / 2, o.w / 2, 0.34, 28, 1, true]} /><meshStandardMaterial color={c} side={2} /></mesh>
  )
  return o.round
    ? <mesh position={[o.x, o.y, o.z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[o.w / 2, o.w / 2, T + 0.06, 28, 1, true]} /><meshStandardMaterial color={c} side={2} /></mesh>
    : <mesh position={[o.x, o.y, o.z]}><boxGeometry args={[T + 0.06, o.h, o.w]} /><meshStandardMaterial color={c} transparent opacity={0.35} /><Edges color={c} /></mesh>
}

export default function WallOpenings() {
  const [sel, setSel] = useState<string[]>(svcs.map(s => s.id).concat(riser.id))
  const [clear, setClear] = useState(50)
  const [pipeType, setPipeType] = useState<'sleeve' | 'rect'>('sleeve')
  const [hosts, setHosts] = useState({ walls: true, floors: true })
  const [out, setOut] = useState<Opening[] | null>(null)
  const [dialog, setDialog] = useState(true)
  const [hover, setHover] = useState<string | null>(null)
  const ctl = useRef<any>(null)

  const run = () => {
    const c = clear / 1000, list: Opening[] = []
    if (hosts.walls) for (const s of svcs.filter(s => sel.includes(s.id))) for (const x of WALLS) {
      const round = s.kind === 'pipe' && pipeType === 'sleeve'
      list.push({ x, y: s.y, z: s.z, w: s.w + 2 * c, h: s.h + 2 * c, round })
    }
    if (hosts.floors && sel.includes(riser.id)) list.push({ x: riser.x, y: H + 0.12, z: riser.z, w: riser.w + 2 * c, h: 0, round: true, floor: true })
    setOut(list)
  }
  const flip = (id: string) => { setSel(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]); setOut(null) }
  const all = [...svcs.map(s => ({ id: s.id, label: s.label, color: s.color })), { id: riser.id, label: riser.label + ' (vertical)', color: riser.color }]
  const h = svcs.find(s => s.id === hover)

  return (
    <Shell active="sleeve-opening" file="DG_Office_MEP.rvt" view="3D View: {3D - Coordination}" onTool={() => setDialog(true)}
      propsTitle={h ? (h.kind === 'tray' ? 'Cable Tray : Ladder' : h.kind === 'duct' ? 'Rectangular Duct : Mitered' : 'Pipe Types : Standard') : 'Basic Wall : Blockwork 250'}
      props={h ? [['Size', h.label.split(' ').pop()!], ['Offset', `${Math.round(h.y * 1000)} mm`], ['Level', 'Level 1']] : [['Walls', '2'], ['Thickness', '250 mm'], ['Fire rating', '2 hr']]}
      browser={[{ label: 'Views (all)', children: [{ label: 'Floor Plans', children: [{ label: 'Level 1 - Builders Work' }] }, { label: '3D Views', children: [{ label: '{3D - Coordination}', on: true }] }] }, { label: 'Families', children: [{ label: 'BIMLABS_Opening_Rect' }, { label: 'BIMLABS_Sleeve_Round' }] }]}
      status={h ? h.label : 'Click a service to include or exclude it · drag to orbit · right-drag to pan · wheel to zoom'}
      dialog={dialog ? (
        <Dialog title="Wall Openings · BIMLABS" onClose={() => setDialog(false)}>
          <p className="rv-lbl">Host elements</p>
          <div className="rv-checks">
            <label><input type="checkbox" checked={hosts.walls} onChange={() => { setHosts(v => ({ ...v, walls: !v.walls })); setOut(null) }} />Walls</label>
            <label><input type="checkbox" checked={hosts.floors} onChange={() => { setHosts(v => ({ ...v, floors: !v.floors })); setOut(null) }} />Floors</label>
          </div>
          <p className="rv-lbl">Services <span>{sel.length} of {all.length}</span></p>
          <div className="rv-sel one">
            {all.map(s => <button key={s.id} className={sel.includes(s.id) ? 'on' : ''} onClick={() => flip(s.id)}><i style={{ background: s.color }} />{s.label}</button>)}
          </div>
          <div className="rv-row"><span className="rv-lbl">Clearance</span>
            <div className="rv-seg">{[25, 50, 75].map(v => <button key={v} className={clear === v ? 'on' : ''} onClick={() => { setClear(v); setOut(null) }}>{v} mm</button>)}</div>
          </div>
          <div className="rv-row"><span className="rv-lbl">Pipes</span>
            <div className="rv-seg">{([['sleeve', 'Sleeves'], ['rect', 'Rectangular']] as const).map(([v, l]) => <button key={v} className={pipeType === v ? 'on' : ''} onClick={() => { setPipeType(v); setOut(null) }}>{l}</button>)}</div>
          </div>
          <div className="rv-btns"><button className="rv-go" disabled={!sel.length} onClick={run}>Place Openings</button><button onClick={() => setOut(null)}>Reset</button></div>
          {out && <div className="rv-out" aria-live="polite"><p>✓ <b>{out.length}</b> openings and sleeves placed</p>
            <div><span>Wall openings</span><span>{out.filter(o => !o.round && !o.floor).length}</span></div>
            <div><span>Wall sleeves</span><span>{out.filter(o => o.round && !o.floor).length}</span></div>
            <div><span>Floor sleeves</span><span>{out.filter(o => o.floor).length}</span></div></div>}
        </Dialog>
      ) : <button className="rv-reopen" onClick={() => setDialog(true)}>Open Wall Openings</button>}>
      <Canvas camera={{ position: [8, 6, 10], fov: 42 }} dpr={[1, 2]}>
        <color attach="background" args={['#ffffff']} />
        <ambientLight intensity={1.1} /><directionalLight position={[6, 12, 8]} intensity={1.3} />
        <group position={[0, -2.2, -0.8]}>
          <mesh position={[0.5, -0.01, 1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 9]} /><meshStandardMaterial color="#e7e5df" /></mesh>
          <mesh position={[0.5, H + 0.12, 1]}><boxGeometry args={[14, 0.24, 9]} /><meshStandardMaterial color="#c9c6bf" transparent opacity={0.3} depthWrite={false} /><Edges color="#8f8a80" /></mesh>
          {WALLS.map(x => <mesh key={x} position={[x, H / 2, 1]}><boxGeometry args={[T, H, 8]} /><meshStandardMaterial color="#d8d4cc" transparent opacity={out ? 0.55 : 0.85} /><Edges color="#8f8a80" /></mesh>)}
          {svcs.map(s => (
            <group key={s.id} onClick={e => { e.stopPropagation(); flip(s.id) }} onPointerOver={e => { e.stopPropagation(); setHover(s.id) }} onPointerOut={() => setHover(null)}>
              <Body s={{ ...s, color: sel.includes(s.id) ? s.color : '#dde1e6' }} />
            </group>
          ))}
          <mesh position={[riser.x, H / 2 + 1, riser.z]}><cylinderGeometry args={[riser.w / 2, riser.w / 2, H + 2, 24]} /><meshStandardMaterial color={sel.includes(riser.id) ? riser.color : '#dde1e6'} /></mesh>
          {out?.map((o, i) => <Open key={i} o={o} />)}
        </group>
        <OrbitControls ref={ctl} makeDefault enablePan enableZoom zoomToCursor minDistance={4} maxDistance={30} target={[-0.5, 0.6, 0.4]} />
        <GizmoHelper alignment="top-right" margin={[62, 62]}><GizmoViewcube color="#eef1f5" hoverColor="#cfe3ff" textColor="#1f2733" strokeColor="#6b7686" opacity={1} /></GizmoHelper>
      </Canvas>
      <div className="rv-navbar"><button onClick={() => ctl.current?.reset()} aria-label="Zoom to fit">⤢</button></div>
    </Shell>
  )
}
