import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, type Group, type ShadowMaterial } from 'three'
import { ProductModel } from './ProductModel.tsx'
import { SceneCanvas } from './SceneCanvas.tsx'
import { StudioLights } from './StudioLights.tsx'
import { image } from '../services/catalog.ts'
import { lowPower } from '../hooks/useMedia.ts'
import type { HeroPose } from './pose.ts'

function Bag({ pose, color, still, onReady }: { pose: RefObject<HeroPose>; color: string; still: boolean; onReady: () => void }) {
  const group = useRef<Group>(null)
  const ground = useRef<ShadowMaterial>(null)
  const narrow = useThree((s) => s.viewport.aspect < 0.8)
  useEffect(onReady, [onReady])

  useFrame(({ clock, camera, pointer }, dt) => {
    const g = group.current, p = pose.current
    if (!g) return
    const t = still ? 0 : clock.elapsedTime
    const mx = still ? 0 : pointer.x, my = still ? 0 : pointer.y
    const d = (a: number, b: number) => MathUtils.damp(a, b, 5, dt)
    const fit = narrow ? 0.74 : 1
    g.position.set(d(g.position.x, narrow ? p.x * 0.12 : p.x), d(g.position.y, p.y + (narrow ? 0.02 + Math.min(Math.abs(p.x), 1) * 0.5 : 0) + Math.sin(t * 0.9) * 0.035), 0)
    g.rotation.set(d(g.rotation.x, p.rx - my * 0.1), d(g.rotation.y, p.ry + mx * 0.28 + Math.sin(t * 0.35) * 0.32 * p.spin), Math.sin(t * 0.6) * 0.015)
    g.scale.setScalar(d(g.scale.x, p.scale * fit))
    camera.position.set(d(camera.position.x, p.camX + mx * 0.18), d(camera.position.y, p.camY + my * 0.1), d(camera.position.z, narrow ? Math.max(p.camZ * 1.18, 5.1) : p.camZ))
    camera.lookAt(narrow ? p.camX * 0.12 : p.camX, 0, 0)
    if (ground.current) ground.current.opacity = p.shadow
  })
  return (
    <>
      <group ref={group} scale={0.6}><ProductModel id="sac-etoile" color={color} shadows={!lowPower} /></group>
      {!lowPower && (
        <mesh rotation-x={-Math.PI / 2} position-y={-1.02} receiveShadow>
          <planeGeometry args={[14, 14]} />
          <shadowMaterial ref={ground} transparent opacity={0.3} color="#2a0010" />
        </mesh>
      )}
    </>
  )
}

export default function HeroScene({ pose, color, active, still, onReady }: { pose: RefObject<HeroPose>; color: string; active: boolean; still: boolean; onReady: () => void }) {
  return (
    <SceneCanvas label="Sac Étoile en trois dimensions" active={active} shadows={!lowPower} fallback={<Fallback onReady={onReady} />}>
      <StudioLights shadows={!lowPower} />
      <Bag pose={pose} color={color} still={still} onReady={onReady} />
    </SceneCanvas>
  )
}

function Fallback({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return <img src={image('sac-etoile', 1)} alt="Sac Étoile" className="absolute left-1/2 top-1/2 h-[62%] -translate-1/2 rounded-[2rem]" />
}
