import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, OrbitControls } from '@react-three/drei'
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
  { id: 'd1', label: 'Supply duct', kind: 'duct', size: '600 × 400', w: 0.6, h: 0.4, pts: [[-8, 2.95, -2], [3.5, 2.95, -2], [3.5, 2.95, 5.5]] },
  { id: 'p1', label: 'Chilled water pipe', kind: 'pipe', size: 'Ø100', w: 0.11, h: 0.11, pts: [[-8, 3.15, 0.6], [6, 3.15, 0.6]] },
  { id: 'p2', label: 'Condensate pipe', kind: 'pipe', size: 'Ø50', w: 0.06, h: 0.06, pts: [[-8, 3.25, 1.4], [1.5, 3.25, 1.4], [1.5, 3.25, 5.5]] },
  { id: 't1', label: 'Cable tray', kind: 'tray', size: '300 W', w: 0.3, h: 0.1, pts: [[-8, 3.2, 3], [-0.5, 3.2, 3]] }
]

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

const INK = '#5d7096', BLUE = '#5fe3c8', ORANGE = '#ff8a3d'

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
  const color = selected ? BLUE : hover ? '#8ff0dc' : r.kind === 'duct' ? '#2a3954' : r.kind === 'tray' ? '#24314a' : '#33425f'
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

export default function HangerDemo() {
  const [sel, setSel] = useState<string[]>(['d1'])
  const [hover, setHover] = useState<string | null>(null)
  const [type, setType] = useState<'auto' | HType>('auto')
  const [offset, setOffset] = useState(0.6)
  const [custom, setCustom] = useState<number | null>(null)
  const [placed, setPlaced] = useState<{ list: Hanger[]; born: number } | null>(null)
  const now = useRef(0)

  const toggle = (id: string) => { setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]); setPlaced(null) }
  const run = () => setPlaced({ list: runs.filter(r => sel.includes(r.id)).flatMap(r => place(r, offset, custom, type)), born: now.current })
  const summary = useMemo(() => !placed ? [] : runs.filter(r => sel.includes(r.id)).map(r => {
    const hs = placed.list.filter(h => h.run === r.id)
    return { r, n: hs.length, max: custom ?? maxSpacing(r) }
  }), [placed])

  return (
    <div className="hd">
      <div className="hd-view">
        <Canvas camera={{ position: [7.5, 5, 10], fov: 42 }} dpr={[1, 2]} onPointerMissed={() => setHover(null)}>
          <Clock onTime={t => (now.current = t)} />
          <ambientLight intensity={1.1} />
          <directionalLight position={[6, 12, 8]} intensity={1.4} />
          <group position={[0, -2.6, -1.5]}>
            <mesh position={[-1, CEIL + 0.1, 1.75]}>
              <boxGeometry args={[16.5, 0.2, 9.5]} />
              <meshStandardMaterial color="#3aa8ff" transparent opacity={0.05} />
              <Edges color="#33415c" />
            </mesh>
            {[-2.75, 6.25].map(z => (
              <mesh key={z} position={[-1, CEIL - 0.25, z]}><boxGeometry args={[16.5, 0.3, 0.3]} /><meshStandardMaterial color="#18223a" /><Edges color="#33415c" /></mesh>
            ))}
            <gridHelper args={[18, 18, '#1f2c46', '#141d30']} position={[-1, 0, 1.75]} />
            {runs.map(r => <RunMesh key={r.id} r={r} selected={sel.includes(r.id)} hover={hover === r.id} onPick={() => toggle(r.id)} onHover={h => setHover(h ? r.id : null)} />)}
            {placed?.list.map((h, i) => <HangerMesh key={`${placed.born}-${i}`} h={h} delay={i * 0.05} born={placed.born} />)}
          </group>
          <OrbitControls enablePan={false} enableZoom={false} target={[-1, 0.6, 0]} minPolarAngle={0.4} maxPolarAngle={1.45} />
        </Canvas>
        <p className="hd-hint">{hover ? `${runs.find(r => r.id === hover)!.label} · ${runs.find(r => r.id === hover)!.size}` : 'Click a duct, pipe or tray to select it · drag to rotate'}</p>
      </div>

      <div className="hd-panel">
        <div className="hd-step"><span>1</span><b>Select runs</b></div>
        <div className="hd-runs">
          {runs.map(r => (
            <button key={r.id} className={sel.includes(r.id) ? 'on' : ''} aria-pressed={sel.includes(r.id)} onClick={() => toggle(r.id)}>
              <b>{r.label}</b><small>{r.size}</small>
            </button>
          ))}
        </div>
        <div className="hd-step"><span>2</span><b>Hanger settings</b></div>
        <label htmlFor="hd-type">Hanger type</label>
        <div className="chips sm" id="hd-type">
          {([['auto', 'Auto'], ['trapeze', 'Trapeze'], ['clevis', 'Clevis']] as const).map(([v, l]) => (
            <button key={v} className={type === v ? 'on' : ''} onClick={() => { setType(v); setPlaced(null) }}>{l}</button>
          ))}
        </div>
        <label htmlFor="hd-off">Clearance from ends and fittings <b>{offset.toFixed(2)} m</b></label>
        <input id="hd-off" type="range" min="0.2" max="1.2" step="0.05" value={offset} onChange={e => { setOffset(+e.target.value); setPlaced(null) }} />
        <label htmlFor="hd-sp">Maximum spacing <b>{custom ? `${custom.toFixed(1)} m` : 'By size'}</b></label>
        <div className="hd-sp">
          <input id="hd-sp" type="range" min="1.5" max="4.5" step="0.1" value={custom ?? 3} disabled={custom === null} onChange={e => { setCustom(+e.target.value); setPlaced(null) }} />
          <button className={custom === null ? 'on' : ''} onClick={() => { setCustom(custom === null ? 3 : null); setPlaced(null) }}>By size</button>
        </div>
        <div className="hd-step"><span>3</span><b>Run</b></div>
        <div className="hd-actions">
          <button className="btn pri" disabled={!sel.length} onClick={run}>Place hangers</button>
          <button className="btn" onClick={() => setPlaced(null)}>Reset</button>
        </div>
        {placed && (
          <div className="hd-out" aria-live="polite">
            <p><b>{placed.list.length}</b> hangers placed</p>
            {summary.map(({ r, n, max }) => <div key={r.id}><span>{r.label}</span><span>{n} · max {max.toFixed(1)} m</span></div>)}
          </div>
        )}
      </div>
    </div>
  )
}
