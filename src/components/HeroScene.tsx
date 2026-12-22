import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { useRef } from 'react'
import type { Group } from 'three'
import { Model } from './FallbackTwin'

// Cinematic hero backdrop: the KTU study model as a slowly turning hologram,
// with live sensor points pulsing and a slow camera drift.
function Rig({ pins }: { pins: Record<string, string> }) {
  const g = useRef<Group>(null)
  useFrame(({ clock, camera, pointer }) => {
    const t = clock.elapsedTime
    camera.position.x += ((19 + pointer.x * 1.5) - camera.position.x) * 0.03
    camera.position.y += ((8 + pointer.y * 1) - camera.position.y) * 0.03
    camera.lookAt(-4.5, 0.6, 0)
    if (g.current) g.current.position.y = -3.2 + Math.sin(t * 0.5) * 0.08
  })
  return (
    <group ref={g} position={[1.5, -3.2, 0]}>
      <Model pins={pins} spin />
      <gridHelper args={[60, 60, '#1b2a45', '#0e1626']} position={[0, -0.05, 0]} />
    </group>
  )
}

export default function HeroScene({ pins }: { pins: Record<string, string> }) {
  return (
    <Canvas camera={{ position: [19, 8, 19], fov: 34 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <fog attach="fog" args={['#060912', 16, 38]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 14, 6]} intensity={1.2} />
      <pointLight position={[-6, 4, 6]} intensity={30} color="#5fe3c8" />
      <Rig pins={pins} />
      <Sparkles count={70} scale={[26, 12, 18]} size={2} speed={0.25} opacity={0.5} color="#8fd8ff" />
    </Canvas>
  )
}
