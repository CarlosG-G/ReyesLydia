import { useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Camera } from 'lucide-react'
import type { Memory } from '../content/memories'
import FramedPhoto from './FramedPhoto'
import { openLightbox } from '../lib/lightbox'
import './PhotoGallery.css'

export default function PhotoGallery({ photos }: { photos: readonly Memory[] }) {
  const [landscapeIds, setLandscapeIds] = useState<ReadonlySet<string>>(() => new Set())
  const prefersReducedMotion = useReducedMotion()
  const openPhoto = (index: number) =>
    openLightbox(
      photos.map((photo) => ({
        src: photo.imageSrc,
        alt: photo.imageAlt,
        title: photo.title,
        story: photo.story,
      })),
      index,
    )

  return (
    <section className="photo-gallery" id="galeria" aria-labelledby="photo-gallery-title">
      <header className="photo-gallery__header">
        <p className="photo-gallery__eyebrow">
          <Camera size={14} aria-hidden="true" />
          Galería · Nuestro año
        </p>
        <h2 id="photo-gallery-title">El expositor de nuestros mejores momentos</h2>
        <p className="photo-gallery__intro">
          Una pequeña sala de museo con algunos de los momentos que más brillaron este año.
        </p>
      </header>

      {photos.length === 0 ? (
        <p className="photo-gallery__empty" role="status">
          Las paredes están listas: pronto colgaremos aquí nuestros recuerdos.
        </p>
      ) : (
        <ul className="photo-gallery__wall" data-lightbox="own">
          {photos.map((photo, index) => (
            <motion.li
              key={photo.id}
              className={`photo-gallery__item${landscapeIds.has(photo.id) ? ' photo-gallery__item--landscape' : ''}`}
              style={{ '--tilt': `${((index % 5) - 2) * 0.8}deg` } as CSSProperties}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: (index % 3) * 0.08 }}
            >
              <button
                type="button"
                className="photo-gallery__frame"
                aria-label={`Ampliar foto: ${photo.title}`}
                onClick={() => openPhoto(index)}
              >
                <span className="photo-gallery__mat">
                  <FramedPhoto
                    src={photo.imageSrc}
                    alt={photo.imageAlt}
                    decoding="async"
                    onLoad={(event) => {
                      const { naturalWidth, naturalHeight } = event.currentTarget
                      if (naturalWidth <= naturalHeight || landscapeIds.has(photo.id)) return
                      setLandscapeIds((current) => new Set(current).add(photo.id))
                    }}
                  />
                </span>
              </button>
              <p className="photo-gallery__plaque">
                <span>N.º {String(index + 1).padStart(2, '0')}</span>
                {photo.title}
              </p>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}
