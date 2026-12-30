import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Flame, Lightbulb, Pause, Play, Star, Volume2, VolumeX } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import {
  hiddenStarWishReplies,
  hiddenStarsSecret,
  treeOrnaments,
  type HiddenStarId,
} from '../content/christmas'
import { playChime } from '../lib/christmasEffects'
import { sfx } from '../lib/sfx'
import './ChristmasMagic.css'

const maxWishLength = 140
const wishFlightMs = 2600
import { defaultWishReply, getWishReply } from '../lib/wishReply'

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

const defaultMusicVolume = 30

export function ChristmasMusic({ muted }: { muted: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [loadError, setLoadError] = useState(false)
  const [playError, setPlayError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(defaultMusicVolume)

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = defaultMusicVolume / 100
  }, [])
  const [useDeviceVolume, setUseDeviceVolume] = useState(false)

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      return
    }

    try {
      await audio.play()
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setPlayError(true)
    }
  }

  return (
    <section className="christmas-music" aria-label="Música navideña">
      <audio
        ref={audioRef}
        aria-label="Palillos y Panderos, música navideña"
        src={`${import.meta.env.BASE_URL}assets/music/palillos-y-panderos.mp3`}
        autoPlay
        muted={muted}
        loop
        preload="auto"
        onPlay={() => {
          setPlaying(true)
          setPlayError(false)
        }}
        onPause={() => setPlaying(false)}
        onError={() => setLoadError(true)}
      />
      <div className="christmas-music__controls">
        <button type="button" onClick={togglePlayback} disabled={loadError}>
          {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          {playing ? 'Pausar villancico' : 'Reproducir villancico'}
        </button>
        <label>
          Volumen
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            disabled={loadError}
            onChange={(event) => {
              const audio = audioRef.current
              if (!audio) return
              const requestedVolume = event.currentTarget.valueAsNumber
              audio.volume = requestedVolume / 100
              const actualVolume = Math.round(audio.volume * 100)
              setVolume(actualVolume)
              setUseDeviceVolume(requestedVolume !== actualVolume)
            }}
          />
        </label>
      </div>
      {useDeviceVolume && <p role="status">Ajusta el volumen con los botones del dispositivo.</p>}
      {(loadError || playError) && (
        <p role="status">
          {loadError
            ? 'No se pudo cargar el villancico. Recarga la página para reintentar.'
            : 'No se pudo reproducir el villancico. Pulsa reproducir para reintentar.'}
        </p>
      )}
      <small>
        «Palillos y Panderos» · Niña Pastori
      </small>
    </section>
  )
}

const clickableSelector = 'button, a[href], [role="button"], [role="link"]'
const smallSparks = [
  [-32, -15], [-27, -34], [-13, -47], [2, -37], [17, -46],
  [28, -31], [36, -15], [22, -4], [-18, -4],
]
const showCenters = [
  [50, 48], [20, 23], [76, 27], [24, 76], [78, 75],
  [50, 16], [49, 83], [12, 49], [88, 51],
]

function getClickable(target: EventTarget | null) {
  const control = target instanceof Element ? target.closest(clickableSelector) : null
  return control?.closest(':disabled, [aria-disabled="true"], [inert]') ? null : control
}

function createBurst(x: string, y: string, large = false) {
  const burst = document.createElement('div')
  burst.className = 'magic-cursor__burst'
  burst.style.left = x
  burst.style.top = y
  const offsets = large ? Array.from({ length: 16 }, (_, index) => {
    const angle = index * Math.PI / 8
    return [Math.cos(angle), Math.sin(angle)]
  }) : smallSparks

  offsets.forEach(([dx, dy]) => {
    const spark = document.createElement('span')
    spark.style.translate = large
      ? `calc(${dx} * min(22vw, 21vh)) calc(${dy} * min(22vw, 21vh))`
      : `${dx}px ${dy}px`
    burst.append(spark)
  })
  return burst
}

export function MagicCursor() {
  const layerRef = useRef<HTMLDivElement>(null)
  const fireworksRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const fireworks = fireworksRef.current
    if (!fireworks) return

    let lastSpark = 0
    const handleMove = (event: PointerEvent) => {
      if (motionPreference?.matches || event.pointerType !== 'mouse') return
      document.documentElement.style.setProperty(
        '--snow-shift',
        `${((event.clientX / window.innerWidth) - 0.5) * -24}px`,
      )

      const layer = layerRef.current
      if (!layer || event.timeStamp - lastSpark < 45) return
      lastSpark = event.timeStamp
      if (layer.childElementCount > 24) layer.firstElementChild?.remove()

      const spark = document.createElement('span')
      spark.className = 'magic-cursor__spark'
      spark.style.left = `${event.clientX}px`
      spark.style.top = `${event.clientY}px`
      layer.append(spark)
      window.setTimeout(() => spark.remove(), 850)
    }

    const launchFireworks = (control: Element) => {
      if (motionPreference?.matches) return

      if (control.hasAttribute('data-firework-show')) {
        fireworks.querySelector('.magic-cursor__show')?.remove()
        const show = document.createElement('div')
        show.className = 'magic-cursor__show'
        showCenters.forEach(([x, y], index) => {
          const burst = createBurst(`${x}%`, `${y}%`, true)
          burst.style.setProperty('--burst-delay', `${index * 85}ms`)
          show.append(burst)
        })
        fireworks.append(show)
        sfx.fireworkShow(showCenters.length)
        window.setTimeout(() => show.remove(), 2000)
      } else {
        const { left, top, width, height } = control.getBoundingClientRect()
        const bursts = fireworks.querySelectorAll(':scope > .magic-cursor__burst')
        if (bursts.length >= 8) bursts[0].remove()
        const burst = createBurst(`${left + width / 2}px`, `${top + height / 2}px`)
        fireworks.append(burst)
        sfx.sparklePop()
        window.setTimeout(() => burst.remove(), 700)
      }
    }

    const handleOver = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const control = getClickable(event.target)
      if (control && control !== getClickable(event.relatedTarget)) launchFireworks(control)
    }

    const handleClick = (event: MouseEvent) => {
      const control = getClickable(event.target)
      if (!control) return
      if (('pointerType' in event && event.pointerType === 'touch') ||
        (event.detail === 0 && control.hasAttribute('data-firework-show'))) {
        launchFireworks(control)
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerover', handleOver, { passive: true })
    window.addEventListener('click', handleClick, true)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerover', handleOver)
      window.removeEventListener('click', handleClick, true)
    }
  }, [])

  return (
    <div className="magic-cursor" aria-hidden="true">
      <div ref={layerRef} />
      <div ref={fireworksRef} />
    </div>
  )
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
  glowing,
  onFind,
}: {
  id: HiddenStarId
  found: boolean
  glowing: boolean
  onFind: (id: HiddenStarId) => void
}) {
  return (
    <button
      className={`hidden-star hidden-star--${id}${found ? ' hidden-star--found' : ''}${glowing ? ' hidden-star--lit' : ''}`}
      type="button"
      aria-label={found ? 'Estrella encontrada' : 'Estrella escondida'}
      disabled={found}
      onClick={() => onFind(id)}
    >
      <Star size={18} fill="currentColor" aria-hidden="true" />
    </button>
  )
}

const starWishDelay = 2600
const starReplyDuration = 5200

export function StarWishPopup({ order, onClose }: { order: number; onClose: () => void }) {
  const [phase, setPhase] = useState<'wish' | 'reply'>('wish')
  const reply = hiddenStarWishReplies[Math.min(order, hiddenStarWishReplies.length) - 1]

  useEffect(() => {
    sfx.starWish()
    const replyTimer = window.setTimeout(() => {
      setPhase('reply')
      sfx.starAway()
    }, starWishDelay)
    const closeTimer = window.setTimeout(onClose, starWishDelay + starReplyDuration)
    return () => {
      window.clearTimeout(replyTimer)
      window.clearTimeout(closeTimer)
    }
  }, [onClose])

  return createPortal(
    <div className="star-wish">
      <div
        className={`star-wish__card star-wish__card--${phase}`}
        role="status"
        aria-live="polite"
        onClick={onClose}
      >
        <span className="star-wish__star" aria-hidden="true">
          <Star size={46} fill="currentColor" />
        </span>
        {phase === 'wish' ? (
          <>
            <p className="star-wish__title">¡Has encontrado una estrella!</p>
            <p className="star-wish__text">Cierra los ojos y pídele un deseo…</p>
          </>
        ) : (
          <>
            <p className="star-wish__title">La estrella se aleja y susurra:</p>
            <p className="star-wish__reply">{reply}</p>
          </>
        )}
        <span className="star-wish__hint">Toca para cerrar</span>
      </div>
    </div>,
    document.body,
  )
}

const constellationPoints = [
  { x: 84, y: 66 },
  { x: 160, y: 46 },
  { x: 236, y: 26 },
]

export function HiddenStarsProgress({ found, total }: { found: number; total: number }) {
  const complete = found >= total

  return (
    <div className={`stars-progress${complete ? ' stars-progress--complete' : ''}`} role="status">
      <svg className="stars-progress__constellation" viewBox="0 0 320 108" aria-hidden="true" focusable="false">
        <path
          className="stars-progress__horizon"
          d="M0 93 34 79 57 88 112 71 149 91 187 76 211 85 268 64 320 88V108H0Z"
        />
        <path className="stars-progress__moon" d="M48 11A13 13 0 1 0 54 34 15 15 0 0 1 48 11Z" />
        <g className="stars-progress__stardust">
          <path d="M19 54v8m-4-4h8 M111 24v10m-5-5h10 M200 56v12m-6-6h12 M279 16v12m-6-6h12 M296 54v8m-4-4h8" />
          <circle cx="16" cy="24" r="1" />
          <circle cx="65" cy="43" r="1.3" />
          <circle cx="81" cy="17" r="1" />
          <circle cx="122" cy="54" r="1.1" />
          <circle cx="151" cy="17" r="1.4" />
          <circle cx="180" cy="25" r="1" />
          <circle cx="218" cy="12" r="1" />
          <circle cx="251" cy="51" r="1.3" />
          <circle cx="303" cy="33" r="1" />
        </g>
        {complete ? (
          <polyline
            className="stars-progress__line"
            points={constellationPoints.map(({ x, y }) => `${x},${y}`).join(' ')}
            pathLength={1}
          />
        ) : null}
        {constellationPoints.slice(0, total).map(({ x, y }, index) => (
          <g key={`${x}-${y}`}>
            <circle className="stars-progress__star-ring" cx={x} cy={y} r="9" />
            <circle
              className={`stars-progress__star${index < found ? ' stars-progress__star--lit' : ''}`}
              cx={x}
              cy={y}
              r={index < found ? 4.5 : 3}
            />
          </g>
        ))}
      </svg>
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
      {complete ? (
        <>
          <p className="stars-progress__constellation-name">
            En el cielo de invierno, estas tres estrellas se llaman los Tres Reyes Magos.
          </p>
          <p className="stars-progress__secret">{hiddenStarsSecret}</p>
        </>
      ) : null}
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
    if (soundOn) sfx.ornament(index)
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

interface BurningWish {
  text: string
  x: number
  y: number
}

function WishFlight({ text, x, y }: BurningWish) {
  const message = text.replace(/\s+/gu, ' ')
  const letters = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('es').segment(message), ({ segment }) => segment)
    : Array.from(message)

  return createPortal(
    <div
      className="fireplace__flight"
      aria-hidden="true"
      style={{
        '--wish-hearth-x': `${x}vw`,
        '--wish-hearth-y': `${y}dvh`,
        '--wish-flight-duration': `${wishFlightMs}ms`,
      } as CSSProperties}
    >
      <div className="fireplace__embers">
        {Array.from({ length: 30 }, (_, index) => {
          const angle = index * Math.PI / 29
          const distance = 0.55 + ((index * 7) % 11) * 0.05
          return (
            <span
              className="fireplace__ember"
              key={index}
              style={{
                '--ember-x': Math.cos(angle) * distance,
                '--ember-y': -(0.3 + Math.sin(angle) * distance),
                '--ember-delay': `${(index % 6) * 75}ms`,
              } as CSSProperties}
            />
          )
        })}
      </div>
      <div className={`fireplace__letters${letters.length > 55 ? ' fireplace__letters--long' : ''}`}>
        {letters.map((letter, index) => (
          letter === ' ' ? letter : (
            <span
              className="fireplace__letter"
              key={index}
              style={{
                '--letter-delay': `${(index / letters.length) * 320}ms`,
                '--letter-drift': ((index * 17) % 11 - 5) / 5,
              } as CSSProperties}
            >
              {letter}
            </span>
          )
        ))}
      </div>
    </div>,
    document.body,
  )
}

export function WishFireplace({ soundOn }: { soundOn: boolean }) {
  const prefersReducedMotion = useReducedMotion()
  const hearthRef = useRef<HTMLDivElement>(null)
  const [wish, setWish] = useState('')
  const [burning, setBurning] = useState<BurningWish | null>(null)
  const [showReply, setShowReply] = useState(false)
  const [reply, setReply] = useState(defaultWishReply)
  const trimmedWish = wish.trim()

  useEffect(() => {
    if (!burning) return
    const timer = window.setTimeout(() => {
      setBurning(null)
      setShowReply(true)
      sfx.wishGranted()
    }, wishFlightMs)
    return () => window.clearTimeout(timer)
  }, [burning])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trimmedWish || burning) return

    setReply(getWishReply(trimmedWish))
    const hearth = hearthRef.current
    if (hearth && !prefersReducedMotion) {
      const { left, top, width, height } = hearth.getBoundingClientRect()
      setBurning({
        text: trimmedWish,
        x: (left + width / 2) / window.innerWidth * 100,
        y: (top + height * 0.75) / window.innerHeight * 100,
      })
      setShowReply(false)
      if (soundOn) sfx.fireWish(wishFlightMs)
    } else {
      setShowReply(true)
      playChime(soundOn, 0.75)
    }
    setWish('')
  }

  return (
    <div className={`fireplace${burning ? ' fireplace--burning' : ''}`}>
      <div ref={hearthRef} className="fireplace__hearth" aria-hidden="true">
        <div className="fireplace__mantel" />
        <div className="fireplace__opening">
          <span className="fireplace__flame fireplace__flame--1" />
          <span className="fireplace__flame fireplace__flame--2" />
          <span className="fireplace__flame fireplace__flame--3" />
          <span className="fireplace__log" />
        </div>
      </div>
      {burning && <WishFlight {...burning} />}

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
          {showReply ? <span className="fireplace__reply">{reply}</span> : burning
            ? 'Tu deseo sube al cielo convertido en chispas…'
            : null}
        </p>
      </form>
    </div>
  )
}
