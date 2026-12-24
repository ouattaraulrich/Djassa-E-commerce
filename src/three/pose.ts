/** Pose de l'objet et de la caméra, écrite par la timeline GSAP de la page et lue par la scène à chaque image. */
export interface HeroPose { x: number; y: number; rx: number; ry: number; scale: number; camX: number; camY: number; camZ: number; spin: number; shadow: number }
export const heroStart: HeroPose = { x: 0, y: -0.05, rx: 0.04, ry: -0.35, scale: 1, camX: 0, camY: 0.15, camZ: 6, spin: 1, shadow: 0.34 }
