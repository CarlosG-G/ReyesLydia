export interface RoyalKing {
  id: 'melchor' | 'gaspar' | 'baltasar'
  name: string
  /** Keyed first frame of the clip: the king riding his camel. */
  rider: string
  /** Dismount + dance + remount clip on a flat teal background, ending on the rider frame. */
  dance: string
  width: number
  height: number
  /** Pixel boxes [x0, y0, x1, y1] where a neighbouring camel peeks into the riding frame. */
  strays?: Array<[number, number, number, number]>
  /** Seconds [from, to] of a baked-in crossfade; the last clean frame is held instead. */
  holdFrame?: [number, number]
}

export const royalKings: RoyalKing[] = [
  {
    id: 'melchor',
    name: 'Melchor',
    rider: '/assets/animacion/melchor-montado.webp',
    dance: '/assets/animacion/melchor-baile.mp4',
    width: 612,
    height: 640,
    holdFrame: [9.69, 9.9],
  },
  {
    id: 'gaspar',
    name: 'Gaspar',
    rider: '/assets/animacion/gaspar-montado.webp',
    dance: '/assets/animacion/gaspar-baile.mp4',
    width: 552,
    height: 618,
    strays: [
      [-20, -20, 100, 360],
      [470, 360, 560, 640],
    ],
  },
  {
    id: 'baltasar',
    name: 'Baltasar',
    rider: '/assets/animacion/baltasar-montado.webp',
    dance: '/assets/animacion/baltasar-baile.mp4',
    width: 540,
    height: 640,
  },
]

export const kingRiderImages = royalKings.map((king) => king.rider)
