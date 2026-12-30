export interface GiftItem {
  id: string
  title: string
  description: string
  image: string
  paperColor: string
  ribbonColor: string
}

export const gifts: GiftItem[] = [
  {
    id: 'el-barrio',
    title: 'El Barrio + sombrero',
    description: 'Entradas FRONT STAGE para El Barrio y un sombrero.',
    image: '/assets/gifts/el-barrio-front-stage.svg',
    paperColor: '#1e3348',
    ribbonColor: '#e5c27b',
  },
  {
    id: 'analisis-adn',
    title: 'Análisis de ADN',
    description:
      'Análisis de ADN para alergias e intolerancias alimenticias. Caduca el 29/05/2027.',
    image: '/assets/gifts/analisis-adn.svg',
    paperColor: '#496e70',
    ribbonColor: '#e8d6a8',
  },
  {
    id: 'antonito-molina',
    title: 'Antoñito Molina',
    description: 'Entradas FRONT STAGE para Antoñito Molina.',
    image: '/assets/gifts/antonito-molina-front-stage.svg',
    paperColor: '#69414e',
    ribbonColor: '#f2d89d',
  },
  {
    id: 'falla-sevilla',
    title: 'El Falla en Sevilla',
    description: 'Entradas para ver el Falla en Sevilla.',
    image: '/assets/gifts/falla-sevilla.svg',
    paperColor: '#593e6e',
    ribbonColor: '#f6cc92',
  },
  {
    id: 'mystery-box',
    title: 'Mystery Box',
    description: 'Una caja misteriosa. Su contenido solo lo descubrirás al abrirla en persona.',
    image: '/assets/gifts/mystery-box.svg',
    paperColor: '#384466',
    ribbonColor: '#e8c885',
  },
]

export const hiddenStarsGift: GiftItem = {
  id: 'hidden-stars-openbank',
  title: 'Tarjeta regalo Openbank',
  description:
    '¡Tienes 100 € para gastarte donde quieras! Es una tarjeta prepago de Openbank que he puesto a tu nombre.',
  image: '/assets/gifts/openbank-prepaid-card.svg',
  paperColor: '#293a58',
  ribbonColor: '#f0d28b',
}

export const giftImages = gifts.map((gift) => gift.image)
