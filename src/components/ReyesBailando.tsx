import { useRef, useState } from 'react'
import './ReyesBailando.css'

const reyes = [
  { id: 'melchor', nombre: 'Melchor' },
  { id: 'gaspar', nombre: 'Gaspar' },
  { id: 'baltasar', nombre: 'Baltasar' },
] as const

type ReyId = (typeof reyes)[number]['id']

export default function ReyesBailando() {
  const [bailando, setBailando] = useState<ReyId | null>(null)
  const videos = useRef<Partial<Record<ReyId, HTMLVideoElement | null>>>({})

  const tocarRey = (id: ReyId) => {
    for (const rey of reyes) {
      const video = videos.current[rey.id]
      if (!video) continue
      if (rey.id === id && bailando !== id) {
        video.currentTime = 0
        void video.play()
      } else {
        video.pause()
        video.currentTime = 0
      }
    }
    setBailando(bailando === id ? null : id)
  }

  return (
    <section className="reyes-bailando" aria-labelledby="reyes-bailando-title">
      <p className="welcome-section__eyebrow">LOS REYES HAN LLEGADO</p>
      <h2 id="reyes-bailando-title">Toca a un Rey y mira cómo baila</h2>
      <p className="reyes-bailando__intro">
        Cada uno se baja de su camello y se marca un baile con su pandero.
        Solo baila el que toques.
      </p>
      <div className="reyes-bailando__grid">
        {reyes.map((rey) => (
          <button
            key={rey.id}
            type="button"
            className={`reyes-bailando__rey${bailando === rey.id ? ' reyes-bailando__rey--bailando' : ''}`}
            onClick={() => tocarRey(rey.id)}
            aria-pressed={bailando === rey.id}
            aria-label={
              bailando === rey.id
                ? `Parar el baile de ${rey.nombre}`
                : `Hacer bailar a ${rey.nombre}`
            }
          >
            <video
              ref={(el) => {
                videos.current[rey.id] = el
              }}
              src={`/assets/animacion/${rey.id}.mp4`}
              poster={`/assets/animacion/${rey.id}.jpg`}
              muted
              loop
              playsInline
              preload="metadata"
            />
            <span>{rey.nombre}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
