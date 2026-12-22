// Dev-only page that renders each project's cover image. Screenshot at 1600x900.
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Edges, Line } from '@react-three/drei'
import { useParams } from 'react-router-dom'
import { useMemo } from 'react'
import * as THREE from 'three'
import { Model } from '../components/FallbackTwin'

const STEEL = '#8d99ab', DUCT = '#b7c3d3', CHW = '#2f8cff', CND = '#3ddc84', TRAY = '#ff9f43', ACC = '#5fe3c8', CONC = '#1b2438'

function Stage({ children, cam, fov = 32, target = [0, 0, 0] as [number, number, number] }: { children: React.ReactNode; cam: [number, number, number]; fov?: number; target?: [number, number, number] }) {
  return (
    <Canvas shadows dpr={2} camera={{ position: cam, fov }} gl={{ preserveDrawingBuffer: true, antialias: true }}
      onCreated={({ camera }) => camera.lookAt(...target)}>
      <color attach="background" args={['#070b15']} />
      <fog attach="fog" args={['#070b15', 18, 46]} />
      <hemisphereLight args={['#bcd4ff', '#0b1020', 0.7]} />
      <directionalLight position={[8, 14, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <pointLight position={[-8, 5, 6]} intensity={60} color={ACC} />
      <pointLight position={[8, 3, -6]} intensity={40} color="#3aa8ff" />
      {children}
    </Canvas>
  )
}

const Box = ({ p, s, c, m = 0.2, r = 0.6, o = 1, e }: { p: number[]; s: number[]; c: string; m?: number; r?: number; o?: number; e?: string }) => (
  <mesh position={p as any} castShadow receiveShadow>
    <boxGeometry args={s as any} />
    <meshStandardMaterial color={c} metalness={m} roughness={r} transparent={o < 1} opacity={o} />
    {e && <Edges color={e} />}
  </mesh>
)
const Pipe = ({ a, b, rad, c }: { a: number[]; b: number[]; rad: number; c: string }) => {
  const { pos, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A)
    return { pos: A.clone().add(B).multiplyScalar(0.5), len: d.length(), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) }
  }, [a, b])
  return <mesh position={pos} quaternion={q} castShadow><cylinderGeometry args={[rad, rad, len, 32]} /><meshStandardMaterial color={c} metalness={0.4} roughness={0.35} /></mesh>
}

function Hangers() {
  const H = 3.2
  const xs = [-6, -4, -2, 0, 2, 4, 6]
  return (
    <group position={[0, -1.6, 0]}>
      <Box p={[0, H + 0.15, 0]} s={[16, 0.3, 7]} c="#3a4a6a" r={0.9} o={0.22} e="#4a5d80" />
      <Box p={[0, -0.05, 0]} s={[16, 0.1, 7]} c="#0d1422" r={1} />
      <Box p={[0, 2.35, -1.6]} s={[15, 0.5, 0.9]} c={DUCT} m={0.7} r={0.35} />
      <Pipe a={[-7.5, 2.4, 0.4]} b={[7.5, 2.4, 0.4]} rad={0.11} c={CHW} />
      <Pipe a={[-7.5, 2.4, 0.9]} b={[7.5, 2.4, 0.9]} rad={0.11} c={CHW} />
      <Pipe a={[-7.5, 2.45, 1.4]} b={[7.5, 2.45, 1.4]} rad={0.06} c={CND} />
      <Box p={[0, 2.5, 2.4]} s={[15, 0.1, 0.6]} c={TRAY} m={0.5} r={0.4} />
      {xs.map(x => (
        <group key={x}>
          {/* duct trapeze */}
          <Pipe a={[x, 2.05, -2.15]} b={[x, H, -2.15]} rad={0.018} c={STEEL} />
          <Pipe a={[x, 2.05, -1.05]} b={[x, H, -1.05]} rad={0.018} c={STEEL} />
          <Box p={[x, 2.06, -1.6]} s={[0.08, 0.08, 1.3]} c={ACC} m={0.6} r={0.3} />
          {/* pipe rack */}
          <Pipe a={[x + 0.5, 2.25, 0.15]} b={[x + 0.5, H, 0.15]} rad={0.018} c={STEEL} />
          <Pipe a={[x + 0.5, 2.25, 1.65]} b={[x + 0.5, H, 1.65]} rad={0.018} c={STEEL} />
          <Box p={[x + 0.5, 2.26, 0.9]} s={[0.08, 0.08, 1.6]} c={ACC} m={0.6} r={0.3} />
          {/* tray */}
          <Pipe a={[x + 0.25, 2.42, 2.05]} b={[x + 0.25, H, 2.05]} rad={0.018} c={STEEL} />
          <Pipe a={[x + 0.25, 2.42, 2.75]} b={[x + 0.25, H, 2.75]} rad={0.018} c={STEEL} />
          <Box p={[x + 0.25, 2.43, 2.4]} s={[0.06, 0.06, 0.8]} c={ACC} m={0.6} r={0.3} />
        </group>
      ))}
    </group>
  )
}

function Walls() {
  return (
    <group position={[0, -2, 0]}>
      <Box p={[0, -0.05, 0]} s={[18, 0.1, 10]} c="#0d1422" r={1} />
      {[-3, 2.5].map(x => <Box key={x} p={[x, 1.8, 0]} s={[0.3, 3.6, 9]} c="#4a5a7c" r={0.85} o={0.45} />)}
      <Box p={[0, 3.75, 0]} s={[14, 0.3, 9]} c={CONC} r={0.9} o={0.5} />
      <Box p={[0, 2.8, -2.2]} s={[14, 0.6, 1]} c={DUCT} m={0.7} r={0.35} />
      <Pipe a={[-7, 2.2, 0.6]} b={[7, 2.2, 0.6]} rad={0.13} c={CHW} />
      <Pipe a={[-7, 2.2, 1.2]} b={[7, 2.2, 1.2]} rad={0.13} c={CHW} />
      <Pipe a={[-7, 1.6, 2.6]} b={[7, 1.6, 2.6]} rad={0.08} c={CND} />
      <Box p={[0, 2.9, 3.4]} s={[14, 0.1, 0.6]} c={TRAY} m={0.5} r={0.4} />
      {[-3, 2.5].map(x => (
        <group key={x}>
          <Box p={[x, 2.8, -2.2]} s={[0.36, 0.84, 1.24]} c={ACC} o={0.35} e={ACC} />
          {[0.6, 1.2].map(z => <mesh key={z} position={[x, 2.2, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.22, 0.22, 0.38, 32, 1, true]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh>)}
          <mesh position={[x, 1.6, 2.6]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.15, 0.15, 0.38, 32, 1, true]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh>
          <Box p={[x, 2.9, 3.4]} s={[0.36, 0.3, 0.8]} c={ACC} o={0.35} e={ACC} />
        </group>
      ))}
    </group>
  )
}

function Airflow() {
  // plan view duct network with direction arrows
  const runs: [number, number, number, number, number][] = [[-7, 0, 7, 0, 0.9], [-2, 0, -2, 5, 0.6], [3, 0, 3, -5, 0.6], [-2, 5, 5, 5, 0.45], [3, -5, -5, -5, 0.45]]
  const arrows: { p: [number, number, number]; r: number }[] = []
  runs.forEach(([x1, z1, x2, z2]) => {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.floor(L / 2.2)
    for (let i = 1; i <= n; i++) { const t = i / (n + 1); arrows.push({ p: [x1 + (x2 - x1) * t, 0.55, z1 + (z2 - z1) * t], r: Math.atan2(x2 - x1, z2 - z1) }) }
  })
  return (
    <group>
      <Box p={[0, -0.05, 0]} s={[22, 0.1, 16]} c="#0d1422" r={1} />
      <gridHelper args={[22, 22, '#1f2c46', '#141d30']} position={[0, 0.01, 0]} />
      <Box p={[-8.2, 0.5, 0]} s={[2, 1, 2.2]} c="#3a4a66" m={0.4} r={0.5} e={ACC} />
      {runs.map(([x1, z1, x2, z2, w], i) => {
        const L = Math.hypot(x2 - x1, z2 - z1)
        return <mesh key={i} position={[(x1 + x2) / 2, 0.3, (z1 + z2) / 2]} rotation={[0, Math.atan2(x2 - x1, z2 - z1), 0]} castShadow receiveShadow>
          <boxGeometry args={[w, 0.4, L + w]} /><meshStandardMaterial color={DUCT} metalness={0.6} roughness={0.4} />
        </mesh>
      })}
      {arrows.map((a, i) => <mesh key={i} position={a.p} rotation={[Math.PI / 2, 0, -a.r]}><coneGeometry args={[0.22, 0.6, 3]} /><meshStandardMaterial color={TRAY} emissive={TRAY} emissiveIntensity={0.6} /></mesh>)}
      {[[5, 5], [-5, -5], [7, 0]].map(([x, z]) => <Box key={`${x}${z}`} p={[x, 0.35, z]} s={[0.9, 0.5, 0.9]} c={ACC} o={0.6} e={ACC} />)}
    </group>
  )
}

function Road() {
  const pts = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(-14, 0, 6), new THREE.Vector3(-6, 0.4, 3), new THREE.Vector3(0, 0.8, -1), new THREE.Vector3(6, 0.5, -3), new THREE.Vector3(14, 0.2, -7)]), [])
  const ribbon = useMemo(() => {
    const g = new THREE.BufferGeometry(), N = 200, W = 1.6, pos: number[] = [], idx: number[] = []
    for (let i = 0; i <= N; i++) {
      const p = pts.getPoint(i / N), t = pts.getTangent(i / N), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(W)
      pos.push(p.x + n.x, p.y + 0.05, p.z + n.z, p.x - n.x, p.y + 0.05, p.z - n.z)
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
  }, [pts])
  const centre = useMemo(() => pts.getPoints(120).map(p => [p.x, p.y + 0.08, p.z] as [number, number, number]), [pts])
  const sections = useMemo(() => Array.from({ length: 13 }, (_, i) => {
    const u = (i + 1) / 14, p = pts.getPoint(u), t = pts.getTangent(u), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(3.2)
    return [[p.x + n.x, p.y + 0.06, p.z + n.z], [p.x - n.x, p.y + 0.06, p.z - n.z]] as [number, number, number][]
  }), [pts])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30, 60, 45]} /><meshStandardMaterial color="#0f182a" wireframe={false} roughness={1} /></mesh>
      <gridHelper args={[40, 40, '#1f2c46', '#141d30']} position={[0, 0.02, 0]} />
      <mesh geometry={ribbon} castShadow receiveShadow><meshStandardMaterial color="#2c3548" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <Line points={centre} color={TRAY} lineWidth={2} dashed dashSize={0.6} gapSize={0.4} />
      {sections.map((s, i) => <Line key={i} points={s} color={ACC} lineWidth={1.2} transparent opacity={0.7} />)}
    </group>
  )
}

function PurgerUI() {
  const rows: [string, string, string][] = [
    ['Floor Plans / Working', 'Level 02 - Coordination copy', 'Safe to delete'], ['Floor Plans / Working', 'Level 03 - Temp', 'Safe to delete'],
    ['Sections / Working', 'Section 14 (old)', 'Safe to delete'], ['3D Views', 'Walkthrough - Lobby', 'Review first'],
    ['Renderings', 'Atrium render v2', 'Review first'], ['Schedules', 'Door Schedule - Draft', 'Safe to delete'],
    ['Legends', 'Fire rating legend', 'Excluded'], ['Floor Plans / Issue', 'Level 01 - GA (dependent)', 'Protected']
  ]
  const col: Record<string, string> = { 'Safe to delete': ACC, 'Review first': TRAY, Excluded: '#7c879a', Protected: '#3aa8ff' }
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: 'radial-gradient(ellipse at 50% 30%,#13203a,#070b15 75%)', fontFamily: 'Inter Tight, system-ui, sans-serif' }}>
      <div style={{ width: 1120, borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(255,255,255,.12)', background: '#0e1526', boxShadow: '0 60px 120px rgba(0,0,0,.6)', color: '#e6ecf5' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 20px', background: '#121b30', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
          {['#ff5f57', '#febc2e', '#28c840'].map(c => <i key={c} style={{ width: 12, height: 12, borderRadius: 9, background: c }} />)}
          <b style={{ marginLeft: 12, fontWeight: 500 }}>View Purger</b><span style={{ color: '#7c879a', marginLeft: 'auto', fontSize: 14 }}>Revit 2027 · 214 unplaced views found</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, padding: 20 }}>
          {[['Safe to delete', 168], ['Review first', 21], ['Excluded', 13], ['Protected', 12]].map(([k, n]) => (
            <div key={k} style={{ padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,.08)', background: 'rgba(255,255,255,.03)' }}>
              <div style={{ fontSize: 13, color: col[k as string] }}>{k}</div><div style={{ fontSize: 34, fontFamily: 'Instrument Serif, serif' }}>{n}</div>
            </div>))}
        </div>
        <div style={{ padding: '0 20px 20px' }}>
          {rows.map(([f, v, st], i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '28px 1.2fr 1.6fr 160px', alignItems: 'center', padding: '11px 12px', borderTop: '1px solid rgba(255,255,255,.06)', fontSize: 15, background: i === 1 ? 'rgba(95,227,200,.06)' : undefined }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${st === 'Safe to delete' ? ACC : '#3a4660'}`, background: st === 'Safe to delete' ? ACC : 'none' }} />
              <span style={{ color: '#7c879a' }}>{f}</span><span>{v}</span>
              <span style={{ justifySelf: 'end', fontSize: 13, color: col[st], border: `1px solid ${col[st]}55`, borderRadius: 99, padding: '3px 10px', textAlign: 'center' } as any}>{st}</span>
            </div>))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,.08)', background: '#121b30' }}>
          <span style={{ padding: '10px 20px', borderRadius: 99, border: '1px solid rgba(255,255,255,.15)' }}>Cancel</span>
          <span style={{ padding: '10px 20px', borderRadius: 99, background: ACC, color: '#04110e', fontWeight: 500 }}>Purge 168 views</span>
        </div>
      </div>
    </div>
  )
}

export default function Covers() {
  const { slug } = useParams()
  const body = (() => {
    switch (slug) {
      case 'ktu-digital-twin': return <Stage cam={[12.5, 6.5, 12.5]} target={[0, 0.2, 0]}><group position={[0, -3.4, 0]}><Model spin={false} pins={{ 'CH-KTU-01': '#e5484d', 'AHU-KTU-01': '#1f9d6b', 'FCU-LAB1': '#e08a00', 'FCU-LAB2': '#1f9d6b', 'FCU-ADM': '#1f9d6b' }} /><ContactShadows opacity={0.7} scale={30} blur={2.5} color="#000" /><gridHelper args={[40, 40, '#1f2c46', '#141d30']} /></group></Stage>
      case 'ktu-cad-to-bim': return <Stage cam={[-12.5, 6.5, 12.5]} target={[0, 0.2, 0]}><group position={[0, -3.4, 0]}><Model spin={false} layers={['arch', 'struct']} /><ContactShadows opacity={0.7} scale={30} blur={2.5} color="#000" /><gridHelper args={[40, 40, '#1f2c46', '#141d30']} /></group></Stage>
      case 'hanger-placer': return <Stage cam={[9, 3.4, 11]} fov={40} target={[0.5, 1, 0.2]}><Hangers /></Stage>
      case 'sleeve-opening': return <Stage cam={[11, 3.2, 6.5]} fov={40} target={[-0.5, 0.4, 0.6]}><Walls /></Stage>
      case 'airflow-arrows': return <Stage cam={[3, 16, 11]} fov={40} target={[0, 0, 0]}><Airflow /></Stage>
      case 'kiifb-road-corridor': return <Stage cam={[0, 12, 16]} fov={42} target={[0, 0, 0]}><Road /></Stage>
      case 'view-purger': return <PurgerUI />
      default: return null
    }
  })()
  return <div style={{ position: 'fixed', inset: 0, background: '#070b15' }}>{body}</div>
}
