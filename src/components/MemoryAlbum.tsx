import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, Heart, ImageOff, Plus } from 'lucide-react'
import type { Memory } from '../content/memories'
import './MemoryAlbum.css'

interface MemoryAlbumProps {
  memories: readonly Memory[]
}

function MemoryAlbum({ memories: items }: MemoryAlbumProps) {
  const [openMemoryId, setOpenMemoryId] = useState<string | null>(null)
  const [failedImageIds, setFailedImageIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  const prefersReducedMotion = useReducedMotion()

  return (
    <section className="memory-album" aria-labelledby="memory-album-title">
      <header className="memory-album__header">
        <p className="memory-album__eyebrow">
          <Heart size={14} aria-hidden="true" />
          NUESTRO AÑO
        </p>
        <h2 id="memory-album-title">Pequeños recuerdos, universo enorme.</h2>
        <p className="memory-album__intro">
          Una colección de momentos que siempre quiero guardar contigo.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="memory-album__empty" role="status">
          Este capítulo está esperando nuestros recuerdos.
        </p>
      ) : (
        <div className="memory-album__track" aria-label="Recuerdos compartidos">
          {items.map((memory, index) => {
            const isOpen = openMemoryId === memory.id
            const hasImageFailed = failedImageIds.has(memory.id)

            return (
              <motion.article
                className="memory-card"
                key={memory.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
              >
                <button
                  className="memory-card__button"
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Ocultar' : 'Descubrir'} detalle: ${memory.title}`}
                  onClick={() => setOpenMemoryId(isOpen ? null : memory.id)}
                >
                  <span className="memory-card__image-wrap">
                    {hasImageFailed ? (
                      <span
                        className="memory-card__image-fallback"
                        role="img"
                        aria-label={`Imagen no disponible: ${memory.title}`}
                      >
                        <ImageOff size={25} strokeWidth={1.4} aria-hidden="true" />
                        <span>Imagen no disponible</span>
                      </span>
                    ) : (
                      <img
                        className="memory-card__image"
                        src={memory.imageSrc}
                        alt={memory.imageAlt}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedImageIds((failedIds) =>
                            new Set(failedIds).add(memory.id),
                          )
                        }
                      />
                    )}
                    <span className="memory-card__count">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="memory-card__heading">
                    <span className="memory-card__copy">
                      {memory.dateTime ? (
                        <time className="memory-card__date" dateTime={memory.dateTime}>
                          {memory.dateLabel}
                        </time>
                      ) : (
                        <span className="memory-card__date">{memory.dateLabel}</span>
                      )}
                      <span className="memory-card__title">{memory.title}</span>
                    </span>
                    <span className="memory-card__toggle" aria-hidden="true">
                      {isOpen ? <ArrowDown size={17} /> : <Plus size={17} />}
                    </span>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.p
                      className="memory-card__story"
                      initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                    >
                      {memory.story}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default MemoryAlbum
