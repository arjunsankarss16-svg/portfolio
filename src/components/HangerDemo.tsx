import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, GizmoHelper, GizmoViewcube, OrbitControls } from '@react-three/drei'
import { useMemo, useRef, useState } from 'react'
import type { Group } from 'three'

/*
  Browser version of the Hanger Placer logic.
  Each MEP run is a polyline of straight segments joined by fittings (elbows).
  For every straight segment: keep `endOffset` clear of each end or fitting,
  split the remaining length into the fewest equal bays that do not exceed the
  maximum spacing for that element, and put a hanger at every bay boundary.
*/

type V3 = [number, number, number]
type Kind = 'duct' | 'pipe' | 'tray'
type Run = { id: string; label: string; kind: Kind; size: string; w: number; h: number; pts: V3[] }
type Hanger = { run: string; pos: V3; axis: 'x' | 'z'; type: HType; drop: number; w: number }
type HType = 'trapeze' | 'clevis'

const CEIL = 3.6
const runs: Run[] = [
  { id: 'd1', label: 'Supply Air duct', kind: 'duct', size: '600 × 400', w: 0.6, h: 0.4, pts: [[-8, 2.95, -2], [3.5, 2.95, -2], [3.5, 2.95, 5.5]] },
  { id: 'd2', label: 'Return Air duct', kind: 'duct', size: '500 × 300', w: 0.5, h: 0.3, pts: [[-8, 3.05, -0.6], [5.5, 3.05, -0.6]] },
  { id: 'p1', label: 'Chilled Water pipe', kind: 'pipe', size: 'Ø100', w: 0.11, h: 0.11, pts: [[-8, 3.15, 0.6], [6, 3.15, 0.6]] },
  { id: 'p2', label: 'Condensate pipe', kind: 'pipe', size: 'Ø50', w: 0.06, h: 0.06, pts: [[-8, 3.25, 1.4], [1.5, 3.25, 1.4], [1.5, 3.25, 5.5]] },
  { id: 't1', label: 'Cable tray', kind: 'tray', size: '300 W', w: 0.3, h: 0.1, pts: [[-8, 3.2, 3], [-0.5, 3.2, 3]] },
  { id: 't2', label: 'Cable tray', kind: 'tray', size: '450 W', w: 0.45, h: 0.1, pts: [[-8, 3.25, 4.4], [6, 3.25, 4.4]] }
]
const sysColor: Record<string, string> = { d1: '#9fc3e6', d2: '#c9a3d6', p1: '#5f8fd6', p2: '#6dbb8c', t1: '#c8b59a', t2: '#c8b59a' }
const family: Record<Kind, string> = { duct: 'Rectangular Duct : Mitered Elbows', pipe: 'Pipe Types : Standard', tray: 'Cable Tray with Fittings : Ladder' }

// Typical maximum spacings (m). Replace with the plugin's own table.
export function maxSpacing(r: Run) {
  if (r.kind === 'duct') return r.w > 1 ? 2.4 : 3.0
  if (r.kind === 'tray') return 2.0
  return r.w >= 0.1 ? 4.3 : r.w >= 0.05 ? 3.0 : 2.1
}

export function place(r: Run, endOffset: number, override: number | null, type: 'auto' | HType): Hanger[] {
  const out: Hanger[] = []
  const max = override ?? maxSpacing(r)
  const ht: HType = type === 'auto' ? (r.kind === 'pipe' ? 'clevis' : 'trapeze') : type
  for (let i = 0; i < r.pts.length - 1; i++) {
    const [a, b] = [r.pts[i], r.pts[i + 1]]
    const axis = a[0] !== b[0] ? 'x' : 'z'
    const k = axis === 'x' ? 0 : 2
    const L = Math.abs(b[k] - a[k]), sign = Math.sign(b[k] - a[k])
    const usable = L - 2 * endOffset
    const at = (d: number): V3 => { const p = [...a] as V3; p[k] = a[k] + sign * d; return p }
    if (usable <= 0) { out.push({ run: r.id, pos: at(L / 2), axis, type: ht, drop: CEIL - (a[1] - r.h / 2), w: r.w }); continue }
    const n = Math.max(1, Math.ceil(usable / max - 1e-9))
    for (let j = 0; j <= n; j++) out.push({ run: r.id, pos: at(endOffset + (usable * j) / n), axis, type: ht, drop: CEIL - (a[1] - r.h / 2), w: r.w })
  }
  return out
}

const INK = '#6b7686', SEL = '#2f7fe0', ORANGE = '#e8772e'

function Segment({ a, b, r, color }: { a: V3; b: V3; r: Run; color: string }) {
  const axis = a[0] !== b[0] ? 0 : 2
  const L = Math.abs(b[axis] - a[axis]) + (r.kind === 'pipe' ? 0 : r.w)
  const mid: V3 = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]
  if (r.kind === 'pipe') return (
    <mesh position={mid} rotation={axis === 0 ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r.w / 2, r.w / 2, L, 20]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  )
  const size: V3 = axis === 0 ? [L, r.h, r.w] : [r.w, r.h, L]
  return (
    <mesh position={mid}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} transparent={r.kind === 'tray'} opacity={r.kind === 'tray' ? 0.85 : 1} />
      <Edges color={INK} />
    </mesh>
  )
}

function RunMesh({ r, selected, hover, onPick, onHover }: { r: Run; selected: boolean; hover: boolean; onPick: () => void; onHover: (h: boolean) => void }) {
  const color = selected ? SEL : hover ? '#8fc0ff' : sysColor[r.id]
  return (
    <group onClick={e => { e.stopPropagation(); onPick() }}
      onPointerOver={e => { e.stopPropagation(); onHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { onHover(false); document.body.style.cursor = '' }}>
      {r.pts.slice(0, -1).map((p, i) => <Segment key={i} a={p} b={r.pts[i + 1]} r={r} color={color} />)}
    </group>
  )
}

function HangerMesh({ h, delay, born }: { h: Hanger; delay: number; born: number }) {
  const g = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = Math.min(1, Math.max(0, (clock.elapsedTime - born - delay) / 0.35))
    g.current.scale.y = 1 - (1 - t) ** 3
    g.current.visible = t > 0
  })
  const half = h.w / 2 + 0.06
  const perp = (d: number): V3 => (h.axis === 'x' ? [0, 0, d] : [d, 0, 0])
  const rod = (x: V3, len: number, key: string) => (
    <mesh key={key} position={[x[0], -len / 2, x[2]]}><cylinderGeometry args={[0.012, 0.012, len, 8]} /><meshStandardMaterial color={ORANGE} /></mesh>
  )
  return (
    <group ref={g} position={[h.pos[0], CEIL, h.pos[2]]} visible={false}>
      {h.type === 'trapeze' ? (
        <>
          {rod(perp(-half), h.drop + 0.04, 'a')}
          {rod(perp(half), h.drop + 0.04, 'b')}
          <mesh position={[0, -h.drop - 0.04, 0]}>
            <boxGeometry args={h.axis === 'x' ? [0.05, 0.04, h.w + 0.2] : [h.w + 0.2, 0.04, 0.05]} />
            <meshStandardMaterial color={ORANGE} />
          </mesh>
        </>
      ) : (
        <>
          {rod([0, 0, 0], h.drop - h.w, 'a')}
          <mesh position={[0, -h.drop + h.w / 2, 0]} rotation={h.axis === 'x' ? [0, Math.PI / 2, 0] : [0, 0, 0]}>
            <torusGeometry args={[h.w / 2 + 0.015, 0.012, 8, 24]} />
            <meshStandardMaterial color={ORANGE} />
          </mesh>
        </>
      )}
    </group>
  )
}

function Clock({ onTime }: { onTime: (t: number) => void }) {
  useFrame(({ clock }) => onTime(clock.elapsedTime))
  return null
}

function Slab() {
  // Concrete slab with downstand beams and columns, drawn semi-transparent like Revit's see-through slab.
  return (
    <group>
      <mesh position={[-1, CEIL + 0.12, 1.75]}>
        <boxGeometry args={[16.5, 0.24, 9.5]} />
        <meshStandardMaterial color="#c9c6bf" transparent opacity={0.38} depthWrite={false} />
        <Edges color="#8f8a80" />
      </mesh>
      {[-2.75, 6.25].map(z => (
        <mesh key={z} position={[-1, CEIL - 0.25, z]}><boxGeometry args={[16.5, 0.5, 0.35]} /><meshStandardMaterial color="#d6d3cc" /><Edges color="#8f8a80" /></mesh>
      ))}
      {[[-9, -2.75], [-9, 6.25], [7, -2.75], [7, 6.25]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, CEIL / 2, z]}><boxGeometry args={[0.45, CEIL, 0.45]} /><meshStandardMaterial color="#d6d3cc" /><Edges color="#8f8a80" /></mesh>
      ))}
      <mesh position={[-1, -0.01, 1.75]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[16.5, 9.5]} /><meshStandardMaterial color="#e7e5df" /></mesh>
    </group>
  )
}

const tabs = ['File', 'Architecture', 'Structure', 'Systems', 'Insert', 'Annotate', 'Analyze', 'Manage', 'Add-Ins', 'BIMLABS']

export default function HangerDemo() {
  const [sel, setSel] = useState<string[]>(['d1'])
  const [hover, setHover] = useState<string | null>(null)
  const [type, setType] = useState<'auto' | HType>('auto')
  const [offset, setOffset] = useState(0.6)
  const [custom, setCustom] = useState<number | null>(null)
  const [placed, setPlaced] = useState<{ list: Hanger[]; born: number } | null>(null)
  const [dialog, setDialog] = useState(true)
  const [kinds, setKinds] = useState<Kind[]>(['duct', 'pipe', 'tray'])
  const now = useRef(0)

  const toggle = (id: string) => { setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]); setPlaced(null) }
  const active = runs.filter(r => sel.includes(r.id) && kinds.includes(r.kind))
  const run = () => setPlaced({ list: active.flatMap(r => place(r, offset, custom, type)), born: now.current })
  const summary = useMemo(() => !placed ? [] : active.map(r => ({ r, n: placed.list.filter(h => h.run === r.id).length, max: custom ?? maxSpacing(r) })), [placed])
  const first = runs.find(r => r.id === (hover ?? sel[0]))
  const flipKind = (k: Kind) => { setKinds(v => v.includes(k) ? v.filter(x => x !== k) : [...v, k]); setPlaced(null) }

  return (
    <div className="rv" aria-label="Interactive Hanger Manager demo in a Revit-style window">
      <div className="rv-title">
        <i className="rv-logo">R</i>
        <span>Autodesk Revit 2024 - DG_Office_MEP.rvt - 3D View: {'{3D - MEP}'}</span>
        <span className="rv-win"><i>–</i><i>▢</i><i>×</i></span>
      </div>
      <div className="rv-tabs">{tabs.map(t => <span key={t} className={t === 'BIMLABS' ? 'on' : t === 'File' ? 'file' : ''}>{t}</span>)}</div>
      <div className="rv-ribbon">
        <div className="rv-panel">
          <button className="rv-big"><b>⇱</b>Modify</button>
          <small>Select</small>
        </div>
        <div className="rv-panel">
          <button className={`rv-big ${dialog ? 'on' : ''}`} onClick={() => setDialog(true)}><b className="rv-ico">⊓</b>Hanger<br />Manager</button>
          <button className="rv-big dim"><b className="rv-ico">▭</b>Wall<br />Openings</button>
          <button className="rv-big dim"><b className="rv-ico">➜</b>Airflow<br />Arrows</button>
          <small>BIMLABS · MEP</small>
        </div>
        <div className="rv-panel hide-s">
          <button className="rv-big dim"><b className="rv-ico">⌗</b>Tag<br />Align</button>
          <button className="rv-big dim"><b className="rv-ico">✎</b>Smart<br />Annotate</button>
          <small>BIMLABS · Annotation</small>
        </div>
      </div>

      <div className="rv-body">
        <aside className="rv-side">
          <div className="rv-pal">
            <h4>Properties</h4>
            {first ? (
              <>
                <p className="rv-fam">{family[first.kind]}</p>
                <dl>
                  <dt>{first.kind === 'duct' ? 'Ducts' : first.kind === 'pipe' ? 'Pipes' : 'Cable Trays'} ({runs.filter(r => sel.includes(r.id) && r.kind === first.kind).length || 1})</dt><dd />
                  <dt>System</dt><dd>{first.label.replace(/ (duct|pipe)$/, '')}</dd>
                  <dt>Size</dt><dd>{first.size}</dd>
                  <dt>Offset</dt><dd>{Math.round(first.pts[0][1] * 1000)} mm</dd>
                  <dt>Reference Level</dt><dd>Level 1</dd>
                </dl>
              </>
            ) : <p className="rv-fam">No selection</p>}
          </div>
          <div className="rv-pal">
            <h4>Project Browser</h4>
            <ul className="rv-tree">
              <li>Views (all)<ul>
                <li>Floor Plans<ul><li>Level 1</li><li>Level 1 - MEP</li></ul></li>
                <li className="on">3D Views<ul><li className="on">{'{3D - MEP}'}</li></ul></li>
                <li>Sections</li>
              </ul></li>
              <li>Sheets (all)</li>
              <li>Families</li>
            </ul>
          </div>
        </aside>

        <div className="rv-view">
          <Canvas camera={{ position: [7, 5.5, 12], fov: 42 }} dpr={[1, 2]} onPointerMissed={() => setHover(null)}>
            <Clock onTime={t => (now.current = t)} />
            <color attach="background" args={['#ffffff']} />
            <ambientLight intensity={1.1} />
            <directionalLight position={[6, 12, 8]} intensity={1.3} />
            <group position={[0, -2.6, -1.5]}>
              <Slab />
              {runs.map(r => <RunMesh key={r.id} r={r} selected={sel.includes(r.id)} hover={hover === r.id} onPick={() => toggle(r.id)} onHover={h => setHover(h ? r.id : null)} />)}
              {placed?.list.map((h, i) => <HangerMesh key={`${placed.born}-${i}`} h={h} delay={i * 0.04} born={placed.born} />)}
            </group>
            <OrbitControls makeDefault enablePan={false} enableZoom={false} target={[-2.6, 0.4, 0.4]} minPolarAngle={0.5} maxPolarAngle={1.5} />
            <GizmoHelper alignment="top-right" margin={[62, 62]}>
              <GizmoViewcube color="#eef1f5" hoverColor="#cfe3ff" textColor="#1f2733" strokeColor="#6b7686" opacity={1} />
            </GizmoHelper>
          </Canvas>

          {dialog && (
            <div className="rv-dlg" role="dialog" aria-label="Hanger Manager">
              <div className="rv-dlg-t"><i className="rv-logo sm">R</i>Hanger Manager · BIMLABS<button onClick={() => setDialog(false)} aria-label="Close dialog">×</button></div>
              <div className="rv-dlg-b">
                <p className="rv-lbl">Categories</p>
                <div className="rv-checks">
                  {([['duct', 'Ducts'], ['tray', 'Cable Trays'], ['pipe', 'Pipes']] as const).map(([k, l]) => (
                    <label key={k}><input type="checkbox" checked={kinds.includes(k)} onChange={() => flipKind(k)} />{l}</label>
                  ))}
                </div>
                <p className="rv-lbl">Selected runs <span>{active.length} of {runs.length}</span></p>
                <div className="rv-sel">
                  {runs.map(r => (
                    <button key={r.id} className={sel.includes(r.id) ? 'on' : ''} disabled={!kinds.includes(r.kind)} onClick={() => toggle(r.id)}>
                      <i style={{ background: sysColor[r.id] }} />{r.label} <small>{r.size}</small>
                    </button>
                  ))}
                </div>
                <div className="rv-row">
                  <span className="rv-lbl">Hanger type</span>
                  <div className="rv-seg">
                    {([['auto', 'Auto'], ['trapeze', 'Trapeze'], ['clevis', 'Clevis']] as const).map(([v, l]) => (
                      <button key={v} className={type === v ? 'on' : ''} onClick={() => { setType(v); setPlaced(null) }}>{l}</button>
                    ))}
                  </div>
                </div>
                <label className="rv-range">End clearance <b>{offset.toFixed(2)} m</b>
                  <input type="range" min="0.2" max="1.2" step="0.05" value={offset} onChange={e => { setOffset(+e.target.value); setPlaced(null) }} />
                </label>
                <label className="rv-range">Max spacing <b>{custom ? `${custom.toFixed(1)} m` : 'By size (table)'}</b>
                  <span className="rv-sp">
                    <input type="range" min="1.5" max="4.5" step="0.1" value={custom ?? 3} disabled={custom === null} onChange={e => { setCustom(+e.target.value); setPlaced(null) }} />
                    <label className="rv-inline"><input type="checkbox" checked={custom === null} onChange={() => { setCustom(custom === null ? 3 : null); setPlaced(null) }} />By size</label>
                  </span>
                </label>
                <div className="rv-btns">
                  <button className="rv-go" disabled={!active.length} onClick={run}>Place Hangers</button>
                  <button onClick={() => setPlaced(null)}>Reset</button>
                </div>
                {placed && (
                  <div className="rv-out" aria-live="polite">
                    <p>✓ <b>{placed.list.length}</b> hangers placed automatically</p>
                    {summary.map(({ r, n, max }) => <div key={r.id}><span>{r.label} {r.size}</span><span>{n} · max {max.toFixed(1)} m</span></div>)}
                  </div>
                )}
              </div>
            </div>
          )}
          {!dialog && <button className="rv-reopen" onClick={() => setDialog(true)}>Open Hanger Manager</button>}
        </div>
      </div>
      <div className="rv-status">
        <span>{hover ? `${first?.label} : ${first?.size}` : 'Click to select, click again to deselect · drag to orbit'}</span>
        <span className="hide-s">1 : 100 · Medium · Shaded</span>
      </div>
    </div>
  )
}
