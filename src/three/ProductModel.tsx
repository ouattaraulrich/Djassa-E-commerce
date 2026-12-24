import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Color, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Vector3 } from 'three'
import { model } from '../services/catalog.ts'

/** Modèle centré et ramené à une taille commune. Le matériau « Main » prend la couleur choisie. */
export function ProductModel({ id, color, shadows = false }: { id: string; color: string; shadows?: boolean }) {
  const { scene } = useGLTF(model(id), false, true)
  const { object, main, owned, scale, center } = useMemo(() => {
    const object = scene.clone(true)
    const owned: MeshStandardMaterial[] = []
    let main: MeshStandardMaterial | null = null
    object.traverse((o) => {
      if (!(o instanceof Mesh)) return
      o.castShadow = shadows; o.receiveShadow = shadows
      let m = (o.material as MeshStandardMaterial).clone()
      if (m.name.startsWith('Glass')) {
        // La vraie transmission redessine toute la scène à chaque image : des reflets sur un voile suffisent ici.
        m.dispose()
        m = new MeshPhysicalMaterial({ name: 'Glass', color: '#ffffff', transparent: true, opacity: 0.16, roughness: 0.02, envMapIntensity: 2.2, depthWrite: false })
        o.castShadow = false; o.renderOrder = 2
      } else if (m instanceof MeshPhysicalMaterial) m.transmission = 0
      if (m.name.startsWith('Main')) main = m
      o.material = m; owned.push(m)
    })
    const box = new Box3().setFromObject(object)
    return { object, main: main as MeshStandardMaterial | null, owned, scale: 2.3 / box.getSize(new Vector3()).length(), center: box.getCenter(new Vector3()).negate() }
  }, [scene, shadows])

  useEffect(() => { main?.color.copy(new Color(color)) }, [main, color])
  // Les géométries et textures restent dans le cache partagé ; seuls nos matériaux clonés sont à libérer.
  useEffect(() => () => owned.forEach((m) => m.dispose()), [owned])

  return <group scale={scale}><primitive object={object} position={center} dispose={null} /></group>
}
