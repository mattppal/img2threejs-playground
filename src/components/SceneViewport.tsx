import { Canvas } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  OrbitControls,
  PerspectiveCamera,
} from '@react-three/drei'
import { useMemo } from 'react'
import { createInstantCameraModel } from '../models/createInstantCameraModel'

function ProceduralSample() {
  const model = useMemo(() => createInstantCameraModel({ scale: 1 }), [])

  return (
    <>
      <PerspectiveCamera makeDefault position={[1.7, 1.1, 2.3]} fov={42} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 3]} intensity={1.1} castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.35} />
      <Environment preset="city" />
      <group position={[0, 0.15, 0]}>
        <primitive object={model} />
      </group>
      <ContactShadows
        position={[0, -0.62, 0]}
        opacity={0.45}
        scale={8}
        blur={2.5}
        far={4}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={1.6}
        maxDistance={6}
        target={[0, 0.1, 0]}
      />
    </>
  )
}

export function SceneViewport() {
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows
        className="!h-full !w-full touch-none"
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#f4f4f5']} />
        <ProceduralSample />
      </Canvas>
    </div>
  )
}
