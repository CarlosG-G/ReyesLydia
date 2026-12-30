export interface TreeOrnament {
  id: string
  label: string
  title: string
  message: string
  color: string
  x: number
  y: number
}

// Avoid quiz answers here: the tree is visible before the quiz starts.
export const treeOrnaments: readonly TreeOrnament[] = [
  {
    id: 'gracias',
    label: 'Para ti',
    title: 'Gracias',
    message: 'Por convertir los días normales en recuerdos bonitos.',
    color: '#c2413f',
    x: 120,
    y: 92,
  },
  {
    id: 'deseo',
    label: 'Un deseo',
    title: 'Para el año que viene',
    message: 'Más vuelos, más risas y muchos más planes juntos.',
    color: '#e6ca9a',
    x: 84,
    y: 150,
  },
  {
    id: 'promesa',
    label: 'Una promesa',
    title: 'Seguir explorando',
    message: 'Buscar sitios nuevos contigo, aunque a veces nos perdamos por el camino.',
    color: '#3f7f68',
    x: 156,
    y: 160,
  },
  {
    id: 'secreto',
    label: 'Un secreto',
    title: 'Mi sonido favorito',
    message: 'Tu risa sigue siendo lo que más me gusta escuchar en Navidad.',
    color: '#5b6fae',
    x: 66,
    y: 218,
  },
  {
    id: 'brindis',
    label: 'Un brindis',
    title: 'Por nosotros',
    message: 'Lo mejor de este año no fueron los lugares, sino compartirlos contigo.',
    color: '#b85a8a',
    x: 176,
    y: 226,
  },
]

export const hiddenStarIds = ['moments', 'tree', 'fireplace'] as const
export const giftPageStarId = 'gift-page' as const
export const giftUnlockStarIds = [...hiddenStarIds, giftPageStarId] as const
export type HiddenStarId = (typeof giftUnlockStarIds)[number]

export const hiddenStarWishReplies = [
  'No, no te voy a comprar un iPhone…',
  'No insistas, que no va a caer…',
  '¿No puedes pedir algo más barato?',
] as const

export const hiddenStarsSecret =
  'Has encontrado las tres estrellas que guiaron a los Reyes. La última pista: el mejor regalo empieza cuando termines el quiz.'
