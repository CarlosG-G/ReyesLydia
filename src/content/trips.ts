export interface TravelPhoto {
  src: string
  alt: string
}

export interface AirTrip {
  id: string
  name: string
  photos: readonly TravelPhoto[]
}

export const airTrips: readonly AirTrip[] = [
  {
    id: 'marruecos',
    name: 'Marruecos',
    photos: [
      {
        src: '/assets/trips/marruecos-01.jpg',
        alt: 'Carlos y Lidia con túnicas tomando el té en Marruecos',
      },
    ],
  },
  {
    id: 'canarias',
    name: 'Canarias',
    photos: [
      {
        src: '/assets/trips/canarias-01.jpg',
        alt: 'Carlos y Lidia frente a las letras de Las Palmas de Gran Canaria',
      },
    ],
  },
  {
    id: 'polonia',
    name: 'Polonia',
    photos: [
      {
        src: '/assets/trips/polonia-01.jpg',
        alt: 'Carlos y Lidia con nieve frente a un castillo en Polonia',
      },
    ],
  },
]
