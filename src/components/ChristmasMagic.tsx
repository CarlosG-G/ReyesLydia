import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Flame, Lightbulb, Star, Volume2, VolumeX } from 'lucide-react'
import {
  hiddenStarsSecret,
  treeOrnaments,
  type HiddenStarId,
} from '../content/christmas'
import { playChime, readStoredList, writeStoredList } from '../lib/christmasEffects'
import './ChristmasMagic.css'

const wishesStorageKey = 'reyes-lydia:wishes'
const maxWishLength = 140
const maxStoredWishes = 12

export function SoundToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      className="sound-toggle"
      type="button"
      aria-pressed={enabled}
      aria-label={enabled ? 'Sonido activado' : 'Activar sonido'}
      onClick={onToggle}
    >
      {enabled ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
      <span aria-hidden="true">{enabled ? 'Sonido activado' : 'Activar sonido'}</span>
    </button>
  )
}

export function MagicCursor() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    let lastSpark = 0
    const handleMove = (event: PointerEvent) => {
      document.documentElement.style.setProperty(
        '--snow-shift',
        `${((event.clientX / window.innerWidth) - 0.5) * -24}px`,
      )

      const layer = layerRef.current
      if (!layer || event.pointerType !== 'mouse' || event.timeStamp - lastSpark < 45) return
      lastSpark = event.timeStamp
      if (layer.childElementCount > 24) layer.firstElementChild?.remove()

      const spark = document.createElement('span')
      spark.className = 'magic-cursor__spark'
      spark.style.left = `${event.clientX}px`
      spark.style.top = `${event.clientY}px`
      layer.append(spark)
      window.setTimeout(() => spark.remove(), 850)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  return <div className="magic-cursor" ref={layerRef} aria-hidden="true" />
}

const bulbs = Array.from({ length: 14 }, (_, index) => index)

export function ChristmasLights({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <div className={`christmas-lights${on ? ' christmas-lights--on' : ''}`}>
      <div className="christmas-lights__wire" aria-hidden="true">
        {bulbs.map((bulb) => (
          <span key={bulb} className="christmas-lights__bulb" />
        ))}
      </div>
      <button
        className="christmas-lights__switch"
        type="button"
        aria-pressed={on}
        onClick={onToggle}
      >
        <Lightbulb size={16} aria-hidden="true" />
        {on ? 'Apagar las luces' : 'Encender las luces'}
      </button>
    </div>
  )
}

export function HiddenStar({
  id,
  found,
  onFind,
}: {
  id: HiddenStarId
  found: boolean
  onFind: (id: HiddenStarId) => void
}) {
  return (
    <button
      className={`hidden-star hidden-star--${id}${found ? ' hidden-star--found' : ''}`}
      type="button"
      aria-label={found ? 'Estrella encontrada' : 'Estrella escondida'}
      disabled={found}
      onClick={() => onFind(id)}
    >
      <Star size={18} fill="currentColor" aria-hidden="true" />
    </button>
  )
}

export function HiddenStarsProgress({ found, total }: { found: number; total: number }) {
  const complete = found >= total

  return (
    <div className={`stars-progress${complete ? ' stars-progress--complete' : ''}`} role="status">
      <p className="stars-progress__count">
        {Array.from({ length: total }, (_, index) => (
          <Star
            key={index}
            size={16}
            fill={index < found ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        ))}
        <span>{found} de {total} estrellas escondidas</span>
      </p>
      {complete ? <p className="stars-progress__secret">{hiddenStarsSecret}</p> : null}
    </div>
  )
}

export function MemoryTree({ soundOn }: { soundOn: boolean }) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [openedIds, setOpenedIds] = useState<string[]>([])
  const active = treeOrnaments.find((ornament) => ornament.id === activeId)

  const openOrnament = (id: string, index: number) => {
    setActiveId(id)
    setOpenedIds((current) => (current.includes(id) ? current : [...current, id]))
    playChime(soundOn, 1 + index * 0.08)
  }

  return (
    <div className="memory-tree">
      <div className="memory-tree__stage">
        <svg className="memory-tree__art" viewBox="0 0 240 300" aria-hidden="true">
          <path d="M120 16l10 20 22 3-16 15 4 22-20-11-20 11 4-22-16-15 22-3z" fill="#f4d27a" />
          <path d="M120 54 50 150h30l-46 66h38l-44 54h184l-44-54h38l-46-66h30z" fill="#1f5a47" />
          <path d="M120 54 50 150h30l-46 66h38l-44 54h92z" fill="#246b54" />
          <path d="M66 140q54 26 108-6M50 206q70 32 140-4" fill="none" stroke="#e6ca9a" strokeDasharray="2 7" strokeLinecap="round" strokeWidth="3" />
          <rect x="106" y="270" width="28" height="24" rx="3" fill="#6b4532" />
        </svg>
        {treeOrnaments.map((ornament, index) => (
          <button
            key={ornament.id}
            className={`memory-tree__ornament${openedIds.includes(ornament.id) ? ' memory-tree__ornament--opened' : ''}${activeId === ornament.id ? ' memory-tree__ornament--active' : ''}`}
            type="button"
            style={{
              left: `${(ornament.x / 240) * 100}%`,
              top: `${(ornament.y / 300) * 100}%`,
              background: ornament.color,
            }}
            aria-label={`Abrir bola: ${ornament.label}`}
            aria-pressed={activeId === ornament.id}
            onClick={() => openOrnament(ornament.id, index)}
          />
        ))}
      </div>
      <div className="memory-tree__message" aria-live="polite">
        {active ? (
          <article key={active.id} className="memory-tree__card">
            <p className="memory-tree__label" style={{ color: active.color }}>{active.label}</p>
            <h3>{active.title}</h3>
            <p>{active.message}</p>
          </article>
        ) : (
          <p className="memory-tree__hint">Toca una bola del árbol para abrirla.</p>
        )}
        <p className="memory-tree__progress">
          {openedIds.length} de {treeOrnaments.length} bolas abiertas
        </p>
      </div>
    </div>
  )
}

export function WishFireplace({ soundOn }: { soundOn: boolean }) {
  const [wish, setWish] = useState('')
  const [burning, setBurning] = useState<string | null>(null)
  const [wishes, setWishes] = useState<string[]>(() => readStoredList(wishesStorageKey))
  const trimmedWish = wish.trim()

  useEffect(() => {
    if (!burning) return
    const timer = window.setTimeout(() => setBurning(null), 1800)
    return () => window.clearTimeout(timer)
  }, [burning])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trimmedWish || burning) return

    const nextWishes = [...wishes, trimmedWish].slice(-maxStoredWishes)
    setWishes(nextWishes)
    writeStoredList(wishesStorageKey, nextWishes)
    setBurning(trimmedWish)
    setWish('')
    playChime(soundOn, 0.75)
  }

  return (
    <div className="fireplace">
      <div className="fireplace__hearth" aria-hidden="true">
        <div className="fireplace__mantel" />
        <div className="fireplace__opening">
          <span className="fireplace__flame fireplace__flame--1" />
          <span className="fireplace__flame fireplace__flame--2" />
          <span className="fireplace__flame fireplace__flame--3" />
          <span className="fireplace__log" />
          {burning ? (
            <>
              <span className="fireplace__paper">{burning}</span>
              {Array.from({ length: 10 }, (_, index) => (
                <span key={index} className={`fireplace__ember fireplace__ember--${index + 1}`} />
              ))}
            </>
          ) : null}
        </div>
      </div>

      <form className="fireplace__form" onSubmit={handleSubmit}>
        <label htmlFor="wish-input">Escribe un deseo para el año que viene</label>
        <textarea
          id="wish-input"
          value={wish}
          maxLength={maxWishLength}
          rows={3}
          placeholder="Deseo que..."
          onChange={(event) => setWish(event.target.value)}
        />
        <div className="fireplace__actions">
          <span className="fireplace__counter">{wish.length}/{maxWishLength}</span>
          <button type="submit" disabled={!trimmedWish || Boolean(burning)}>
            <Flame size={16} aria-hidden="true" />
            Lanzar al fuego
          </button>
        </div>
        <p className="fireplace__status" role="status">
          {burning ? 'Tu deseo sube al cielo convertido en chispas…' : ''}
        </p>
      </form>

      {wishes.length ? (
        <div className="fireplace__sky">
          <p>Tu cielo de deseos</p>
          <ul aria-label="Deseos guardados">
            {wishes.map((savedWish, index) => (
              <li key={`${index}-${savedWish}`} title={savedWish}>
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <span>{savedWish}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
