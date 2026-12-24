import { Component, Suspense, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { NeutralToneMapping } from 'three'
import { lowPower } from '../hooks/useMedia.ts'

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const hasWebGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()

/** Canvas transparent, arrêté hors écran, remplacé par `fallback` si WebGL ou un modèle échoue. */
export function SceneCanvas({ children, fallback, active = true, shadows = false, fov = 28, z = 6, label }: {
  children: ReactNode; fallback: ReactNode; active?: boolean; shadows?: boolean; fov?: number; z?: number; label: string
}) {
  if (!hasWebGL) return fallback
  return (
    <Boundary fallback={fallback}>
      <Canvas
        role="img" aria-label={label}
        shadows={shadows ? 'percentage' : false} dpr={lowPower ? [1, 1.25] : [1, 1.75]} frameloop={active ? 'always' : 'never'}
        camera={{ fov, position: [0, 0, z] }} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </Boundary>
  )
}
