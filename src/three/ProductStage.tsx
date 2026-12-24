import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PresentationControls } from '@react-three/drei'
import type { Group } from 'three'
import { ProductModel } from './ProductModel.tsx'
import { SceneCanvas } from './SceneCanvas.tsx'
import { StudioLights } from './StudioLights.tsx'

function Entrance({ still, children }: { still: boolean; children: ReactNode }) {
  const g = useRef<Group>(null), age = useRef(0)
  useFrame((_, dt) => {
    if (!g.current) return
    age.current += Math.min(dt, 0.1)
    const k = still ? 1 : 1 - Math.pow(1 - Math.min(age.current / 1.1, 1), 4)
    g.current.scale.setScalar(0.7 + 0.3 * k)
    g.current.rotation.y = -0.4 - (1 - k) * 2.4 + (still ? 0 : Math.sin(age.current * 0.4) * 0.25)
  })
  return <group ref={g}>{children}</group>
}

/** Objet seul que l'on fait tourner. `zoom` ajoute le zoom à la molette et au pincement (fiche produit). */
export default function ProductStage({ id, name, color, active, still, zoom = false, fallback }: { id: string; name: string; color: string; active: boolean; still: boolean; zoom?: boolean; fallback: ReactNode }) {
  const object = <Entrance key={id} still={still}><ProductModel id={id} color={color} /></Entrance>
  return (
    <SceneCanvas key={zoom ? id : 'stage'} label={`${name} en trois dimensions`} active={active} z={6.2} fallback={fallback}>
      <StudioLights />
      {zoom
        ? <>{object}<OrbitControls enablePan={false} enableZoom minDistance={3} maxDistance={7.5} minPolarAngle={0.5} maxPolarAngle={1.75} /></>
        : <PresentationControls global={false} cursor={false} snap={false} speed={1.6} polar={[-0.3, 0.4]}>{object}</PresentationControls>}
      <ContactShadows key={id} position={[0, -1.12, 0]} opacity={0.5} scale={6} blur={2.4} far={2.2} resolution={256} color="#2a0010" />
    </SceneCanvas>
  )
}
