import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Center, ContactShadows, Edges, OrbitControls, useGLTF } from '@react-three/drei'

// Procedural stand-ins used until a real export of the family is added.
// For a real family: in Revit export the family to FBX/OBJ, convert to .glb (e.g. Blender), put it in
// public/families/3d/ and set `model` on the family entry.
export type Shape = 'clevis' | 'trapeze' | 'elbow' | 'damper' | 'wall' | 'floor' | 'ring' | 'riser'

const steel = '#c9d1dc'
const accent = '#13a58a'

function M({ c = steel }: { c?: string }) {
  return <meshStandardMaterial color={c} metalness={0.35} roughness={0.45} />
}

function Rod({ y = 0.9, h = 1.8, x = 0 }) {
  return (
    <mesh position={[x, y, 0]}>
      <cylinderGeometry args={[0.035, 0.035, h, 16]} />
      <M />
    </mesh>
  )
}

function Clevis() {
  return (
    <group>
      <Rod y={1.05} h={1.3} />
      {/* clevis strap */}
      <mesh rotation={[0, Math.PI / 2, Math.PI]}>
        <torusGeometry args={[0.4, 0.035, 12, 48, Math.PI]} />
        <M />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.14, 0.07, 0.95]} />
        <M />
      </mesh>
      {/* pipe */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 2.2, 40]} />
        <M c={accent} /><Edges color="#0c6b5a" threshold={30} />
      </mesh>
    </group>
  )
}

function Trapeze() {
  return (
    <group>
      <Rod x={-0.9} y={0.95} h={1.5} />
      <Rod x={0.9} y={0.95} h={1.5} />
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[2.1, 0.14, 0.22]} />
        <M /><Edges color="#8a96ab" />
      </mesh>
      {[-0.45, 0.45].map(x => (
        <mesh key={x} rotation={[Math.PI / 2, 0, 0]} position={[x, 0.47, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 2.2, 32]} />
          <M c={accent} />
        </mesh>
      ))}
    </group>
  )
}

function Elbow() {
  return (
    <group rotation={[0, 0.5, 0]}>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[0.7, 0.28, 24, 48, Math.PI / 2]} />
        <M c={accent} />
      </mesh>
      {[[0.7, -0.18, 0, 0], [-0.18, 0.7, 0, Math.PI / 2]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0, r]}>
          <cylinderGeometry args={[0.33, 0.33, 0.1, 40]} />
          <M />
        </mesh>
      ))}
    </group>
  )
}

function Damper() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.6, 1.1, 0.5]} />
        <M c="#e9edf2" /><Edges color="#8a96ab" />
      </mesh>
      {[-0.3, 0, 0.3].map(y => (
        <mesh key={y} position={[0, y, 0.26]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[1.4, 0.22, 0.02]} />
          <M c={accent} />
        </mesh>
      ))}
      <mesh position={[0.95, 0, 0]}>
        <boxGeometry args={[0.3, 0.4, 0.3]} />
        <M c="#4a576c" />
      </mesh>
    </group>
  )
}

function Wall() {
  return (
    <group>
      <mesh position={[-1, 0.2, 0]}><boxGeometry args={[0.1, 2.2, 1.6]} /><M c="#e9edf2" /><Edges color="#b5bfcd" /></mesh>
      <mesh position={[-0.1, 0, 0]}><boxGeometry args={[1.8, 0.1, 0.14]} /><M /><Edges color="#8a96ab" /></mesh>
      <mesh position={[-0.55, -0.45, 0]} rotation={[0, 0, 0.78]}><boxGeometry args={[1.25, 0.07, 0.1]} /><M /></mesh>
      <mesh position={[0.1, 0.4, 0]}><boxGeometry args={[1.1, 0.7, 1.6]} /><M c={accent} /></mesh>
    </group>
  )
}

function Floor() {
  return (
    <group>
      {[-0.8, 0.8].map(x => (
        <group key={x}>
          <mesh position={[x, -0.3, 0]}><boxGeometry args={[0.1, 1.5, 0.1]} /><M /></mesh>
          <mesh position={[x, -1.06, 0]}><boxGeometry args={[0.36, 0.03, 0.36]} /><M c="#4a576c" /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.8, 0.1, 0.14]} /><M /><Edges color="#8a96ab" /></mesh>
      <mesh position={[0, 0.56, 0]}><boxGeometry args={[1.3, 0.12, 1.8]} /><M c={accent} /></mesh>
    </group>
  )
}

function Ring() {
  return (
    <group>
      <Rod y={1.0} h={1.2} />
      <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.4, 0.035, 12, 48]} /><M /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.36, 0.36, 2.2, 40]} /><M c={accent} /></mesh>
    </group>
  )
}

function Riser() {
  return (
    <group>
      <mesh position={[-0.9, 0, 0]}><boxGeometry args={[0.1, 2.4, 1.6]} /><M c="#e9edf2" /><Edges color="#b5bfcd" /></mesh>
      <mesh position={[0.1, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 2.4, 40]} /><M c={accent} /></mesh>
      <mesh position={[0.1, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.05, 12, 48]} /><M /></mesh>
      <mesh position={[-0.42, 0.2, 0]}><boxGeometry args={[0.8, 0.08, 0.12]} /><M /></mesh>
    </group>
  )
}

const shapes: Record<Shape, () => React.ReactElement> = { clevis: Clevis, trapeze: Trapeze, elbow: Elbow, damper: Damper, wall: Wall, floor: Floor, ring: Ring, riser: Riser }

function Glb({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}

export default function FamilyPreview({ shape, model, interactive = false }: { shape?: Shape; model?: string; interactive?: boolean }) {
  const S = shape ? shapes[shape] : null
  return (
    <Canvas
      frameloop={interactive ? 'always' : 'demand'}
      dpr={[1, 2]}
      camera={{ position: [3.2, 2.2, 3.6], fov: 32 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
    >
      <color attach="background" args={['#f2f4f7']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 3]} intensity={1.6} />
      <directionalLight position={[-3, 2, -4]} intensity={0.5} />
      <Suspense fallback={null}>
        <Bounds fit clip observe margin={1.25}>
          <Center>{model ? <Glb url={model} /> : S ? <S /> : null}</Center>
        </Bounds>
        <ContactShadows position={[0, -1.1, 0]} opacity={0.25} blur={2.4} scale={6} />
      </Suspense>
      {interactive && <OrbitControls makeDefault enablePan={false} autoRotate autoRotateSpeed={1.2} />}
    </Canvas>
  )
}
