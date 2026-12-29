import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  closeLightbox,
  getSnapshot,
  openLightbox,
  step,
  subscribe,
} from '../lib/lightbox'
import './PhotoLightbox.css'

/** Photos that manage their own lightbox (e.g. the gallery with navigation). */
const OWN_LIGHTBOX = '[data-lightbox="own"]'

export default function PhotoLightbox() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  // Every framed photo on the page opens in the lightbox. Capture phase so a
  // photo inside a clickable card opens big instead of toggling the card.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof HTMLImageElement)) return
      if (!target.parentElement?.classList.contains('framed-photo')) return
      if (target.closest(OWN_LIGHTBOX) || target.closest('.magic-lightbox')) return
      event.preventDefault()
      event.stopPropagation()
      openLightbox([{ src: target.getAttribute('src') ?? target.src, alt: target.alt }])
    }
    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      closeLightbox()
    }
  }, [])

  useEffect(() => {
    if (!current) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current])

  if (!current) return null
  const photo = current.photos[current.index]
  const hasMany = current.photos.length > 1

  return createPortal(
    <div
      className="magic-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title ?? photo.alt}
      onClick={closeLightbox}
    >
      <span className="magic-lightbox__bar magic-lightbox__bar--top" aria-hidden="true" />
      <span className="magic-lightbox__bar magic-lightbox__bar--bottom" aria-hidden="true" />
      <figure
        className="magic-lightbox__stage"
        key={`${current.openId}-${current.index}`}
        onClick={(event) => event.stopPropagation()}
      >
        <span className="magic-lightbox__streak" aria-hidden="true" />
        <div className="magic-lightbox__frame">
          <img src={photo.src} alt={photo.alt} />
          <span className="magic-lightbox__sweep" aria-hidden="true" />
          <span className="magic-lightbox__border" aria-hidden="true" />
          <span className="magic-lightbox__corner magic-lightbox__corner--tl" aria-hidden="true" />
          <span className="magic-lightbox__corner magic-lightbox__corner--tr" aria-hidden="true" />
          <span className="magic-lightbox__corner magic-lightbox__corner--bl" aria-hidden="true" />
          <span className="magic-lightbox__corner magic-lightbox__corner--br" aria-hidden="true" />
        </div>
        {photo.title ? (
          <figcaption>
            <strong>{photo.title}</strong>
            {photo.story ? <span>{photo.story}</span> : null}
          </figcaption>
        ) : null}
      </figure>
      <button
        type="button"
        className="magic-lightbox__close"
        aria-label="Cerrar foto"
        onClick={closeLightbox}
      >
        <X size={22} aria-hidden="true" />
      </button>
      {hasMany ? (
        <>
          <button
            type="button"
            className="magic-lightbox__nav magic-lightbox__nav--prev"
            aria-label="Foto anterior"
            onClick={(event) => {
              event.stopPropagation()
              step(-1)
            }}
          >
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="magic-lightbox__nav magic-lightbox__nav--next"
            aria-label="Foto siguiente"
            onClick={(event) => {
              event.stopPropagation()
              step(1)
            }}
          >
            <ChevronRight size={26} aria-hidden="true" />
          </button>
        </>
      ) : null}
    </div>,
    document.body,
  )
}
