import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, OrbitControls, ContactShadows } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import type { Group, Mesh } from 'three'

// A white architectural study model, shown until the real APS models are available.
const INK = '#8a96ab', BLUE = '#5fe3c8'
export const pinSpots: Record<string, [number, number, number]> = {
  'CH-KTU-01': [-3, 0.6, 1.2], 'AHU-KTU-01': [2.6, 7.4, -0.6],
  'FCU-LAB1': [-2.2, 2.4, 0.6], 'FCU-LAB2': [2, 2.4, 0.6], 'FCU-ADM': [0, 4.15, 0.6]
}

type B = { p: [number, number, number]; s: [number, number, number]; c?: string; o?: number; e?: string }
function Box({ p, s, c = '#f7f5f0', o = 1, e = INK }: B) {
  return (
    <mesh position={p} castShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} transparent={o < 1} opacity={o} roughness={0.9} />
      <Edges color={e} threshold={15} />
    </mesh>
  )
}

function Pin({ id, pos, color, active, onPick }: { id: string; pos: [number, number, number]; color: string; active: boolean; onPick?: (id: string) => void }) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => { ref.current?.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3 + pos[0]) * 0.2 + (active ? 0.6 : 0)) })
  return (
    <mesh ref={ref} position={pos} onClick={e => { e.stopPropagation(); onPick?.(id) }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
      <sphereGeometry args={[0.2, 24, 24]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export type FallbackProps = { layers?: string[]; demo?: 'hanger'; pins?: Record<string, string>; active?: string | null; onPick?: (id: string) => void; spin?: boolean }

export function Model({ layers = ['arch', 'struct', 'mep'], demo, pins, active, onPick, spin = true }: FallbackProps) {
  const floors = 4, h = 1.75, w = 8, d = 4.5
  const on = (l: string) => layers.includes(l)
  const cols = useMemo(() => {
    const out: [number, number][] = []
    for (let x = -w / 2 + 0.3; x <= w / 2; x += 2.47) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) out.push([x, z])
    return out
  }, [])
  const g = useRef<Group>(null)
  useFrame((_, dt) => { if (g.current && spin && !active) g.current.rotation.y += dt * 0.06 })
  return (
    <group ref={g}>
      {on('struct') && Array.from({ length: floors + 1 }, (_, i) => <Box key={'s' + i} p={[0, i * h, 0]} s={[w, 0.16, d]} />)}
      {on('struct') && Array.from({ length: floors }, (_, i) => cols.map(([x, z], j) => <Box key={`c${i}-${j}`} p={[x, i * h + h / 2, z]} s={[0.18, h, 0.18]} />))}
      {on('arch') && Array.from({ length: floors }, (_, i) => (
        <group key={'a' + i}>
          <Box p={[0, i * h + h / 2, d / 2 + 0.02]} s={[w, h - 0.2, 0.04]} c="#3aa8ff" o={0.1} e="#3aa8ff" />
          <Box p={[-w / 2 - 0.02, i * h + h / 2, 0]} s={[0.12, h - 0.16, d]} />
          <Box p={[0, i * h + h / 2, -d / 2 - 0.02]} s={[w, h - 0.16, 0.12]} />
          {[-2.2, 0, 2.2].map(x => <Box key={x} p={[x, i * h + h / 2, d / 2 + 0.25]} s={[0.06, h - 0.2, 0.5]} />)}
        </group>
      ))}
      {on('arch') && <Box p={[0, floors * h + 0.35, 0]} s={[w + 0.4, 0.55, d + 0.4]} c="#e4e9f0" o={0.95} e={INK} />}
      {on('mep') && (
        <group>
          <Box p={[2.6, floors * h + 0.6, -0.6]} s={[1.6, 0.9, 1.2]} c={BLUE} o={0.55} e="#0f8b74" />
          <Box p={[-3, 0.5, 1.2]} s={[1.2, 0.85, 0.9]} c={BLUE} o={0.55} e="#0f8b74" />
          <Box p={[3.3, floors * h / 2, -1.6]} s={[0.35, floors * h, 0.35]} c={BLUE} o={0.55} e="#0f8b74" />
          {Array.from({ length: floors }, (_, i) => <Box key={'d' + i} p={[0, (i + 1) * h - 0.4, -1.6]} s={[6.8, 0.28, 0.42]} c={BLUE} o={0.55} e="#0f8b74" />)}
        </group>
      )}
      {demo === 'hanger' && Array.from({ length: floors }, (_, i) =>
        [-3, -1.8, -0.6, 0.6, 1.8, 3].map(x => (
          <group key={`h${i}${x}`}>
            <Box p={[x, (i + 1) * h - 0.16, -1.6]} s={[0.035, 0.24, 0.035]} c="#ff6a00" e="#ff6a00" />
            <Box p={[x, (i + 1) * h - 0.56, -1.6]} s={[0.05, 0.04, 0.6]} c="#ff6a00" e="#ff6a00" />
          </group>
        ))
      )}
      {pins && Object.entries(pins).map(([id, color]) => pinSpots[id] ? <Pin key={id} id={id} pos={pinSpots[id]} color={color} active={active === id} onPick={onPick} /> : null)}
    </group>
  )
}

export default function FallbackTwin(props: FallbackProps) {
  return (
    <Canvas shadows camera={{ position: [13, 9, 14], fov: 36 }} dpr={[1, 2]} onPointerMissed={() => props.onPick?.('')}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 14, 6]} intensity={1.6} castShadow />
      <group position={[0, -3.4, 0]}>
        <Model {...props} />
        <ContactShadows position={[0, -0.1, 0]} opacity={0.35} color="#10213f" scale={22} blur={2.4} far={8} />
      </group>
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2.1} />
    </Canvas>
  )
}
