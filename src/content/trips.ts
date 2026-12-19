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
        src: '/assets/trips/marruecos-01.svg',
        alt: 'Ilustración de prueba 1 para el viaje a Marruecos',
      },
      {
        src: '/assets/trips/marruecos-02.svg',
        alt: 'Ilustración de prueba 2 para el viaje a Marruecos',
      },
      {
        src: '/assets/trips/marruecos-03.svg',
        alt: 'Ilustración de prueba 3 para el viaje a Marruecos',
      },
    ],
  },
  {
    id: 'canarias',
    name: 'Canarias',
    photos: [
      {
        src: '/assets/trips/canarias-01.svg',
        alt: 'Ilustración de prueba 1 para el viaje a Canarias',
      },
      {
        src: '/assets/trips/canarias-02.svg',
        alt: 'Ilustración de prueba 2 para el viaje a Canarias',
      },
      {
        src: '/assets/trips/canarias-03.svg',
        alt: 'Ilustración de prueba 3 para el viaje a Canarias',
      },
    ],
  },
  {
    id: 'polonia',
    name: 'Polonia',
    photos: [
      {
        src: '/assets/trips/polonia-01.svg',
        alt: 'Ilustración de prueba 1 para el viaje a Polonia',
      },
      {
        src: '/assets/trips/polonia-02.svg',
        alt: 'Ilustración de prueba 2 para el viaje a Polonia',
      },
      {
        src: '/assets/trips/polonia-03.svg',
        alt: 'Ilustración de prueba 3 para el viaje a Polonia',
      },
    ],
  },
]
