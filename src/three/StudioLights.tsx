import { Environment, Lightformer } from '@react-three/drei'
import { lowPower } from '../hooks/useMedia.ts'

/** Même lumière que les photos : un soleil franc à droite, une grande boîte douce à gauche. L'environnement n'est calculé qu'une fois. */
export function StudioLights({ shadows = false }: { shadows?: boolean }) {
  return (
    <>
      <directionalLight position={[4, 5, 4]} intensity={2.6} color="#fff1de" castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-2.4, 2.4, 2.4, -2.4, 0.5, 16]} />
      </directionalLight>
      <Environment resolution={lowPower ? 128 : 256} frames={1} environmentIntensity={0.8}>
        <color attach="background" args={['#b9a9ae']} />
        <Lightformer form="rect" intensity={4} position={[-5, 2, 3]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={3} position={[4, 3, -3]} scale={[2, 6, 1]} color="#ffe3bf" />
        <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[1.5, 1.6, 6]} scale={[5, 1.6, 1]} color="#fff1de" />
      </Environment>
    </>
  )
}
