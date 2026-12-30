import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { ArrowLeft, Gift, Link2, LockKeyhole, Sparkles } from 'lucide-react'
import { gifts, hiddenStarsGift, type GiftItem } from '../content/gifts'
import { giftPageStarId, giftUnlockStarIds, type HiddenStarId } from '../content/christmas'
import { HiddenStar } from './ChristmasMagic'
import { sfx } from '../lib/sfx'
import './GiftSelection.css'

interface GiftSelectionProps {
  onBack: () => void
  foundStars: readonly HiddenStarId[]
  starsGlow: boolean
  onFindStar: (id: HiddenStarId) => void
}

interface Point {
  x: number
  y: number
}

const SCRATCH_WIDTH = 480
const SCRATCH_HEIGHT = 320
const GRID_COLUMNS = 60
const GRID_ROWS = 40
const SCRATCH_RADIUS = 41
const SCRATCH_THRESHOLD = 80


function GiftScratchCard({
  gift,
  position,
  onOpen,
}: {
  gift: GiftItem
  position: number
  onOpen: (giftId: string) => void
}) {
  const [scratchPath, setScratchPath] = useState('')
  const [progress, setProgress] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const pathRef = useRef('')
  const activeScratchRef = useRef<{ pointerId: number; point: Point } | null>(null)
  const scratchedCellsRef = useRef(new Set<number>())
  const openedRef = useRef(false)

  const getPoint = (event: PointerEvent<SVGSVGElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * SCRATCH_WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * SCRATCH_HEIGHT,
    }
  }

  const markScratch = (start: Point, end: Point) => {
    const cellWidth = SCRATCH_WIDTH / GRID_COLUMNS
    const cellHeight = SCRATCH_HEIGHT / GRID_ROWS
    const distance = Math.hypot(end.x - start.x, end.y - start.y)
    const steps = Math.max(1, Math.ceil(distance / (cellWidth / 2)))

    for (let step = 0; step <= steps; step += 1) {
      const ratio = step / steps
      const x = start.x + (end.x - start.x) * ratio
      const y = start.y + (end.y - start.y) * ratio
      const minColumn = Math.max(0, Math.floor((x - SCRATCH_RADIUS) / cellWidth))
      const maxColumn = Math.min(
        GRID_COLUMNS - 1,
        Math.floor((x + SCRATCH_RADIUS) / cellWidth),
      )
      const minRow = Math.max(0, Math.floor((y - SCRATCH_RADIUS) / cellHeight))
      const maxRow = Math.min(
        GRID_ROWS - 1,
        Math.floor((y + SCRATCH_RADIUS) / cellHeight),
      )

      for (let row = minRow; row <= maxRow; row += 1) {
        for (let column = minColumn; column <= maxColumn; column += 1) {
          const centerX = (column + 0.5) * cellWidth
          const centerY = (row + 0.5) * cellHeight
          if (Math.hypot(centerX - x, centerY - y) <= SCRATCH_RADIUS) {
            scratchedCellsRef.current.add(row * GRID_COLUMNS + column)
          }
        }
      }
    }

    const nextProgress =
      (100 * scratchedCellsRef.current.size) / (GRID_COLUMNS * GRID_ROWS)
    setProgress(nextProgress)

    if (nextProgress >= SCRATCH_THRESHOLD && !openedRef.current) {
      openedRef.current = true
      setIsRevealed(true)
      sfx.giftReveal()
      onOpen(gift.id)
    }
  }

  const appendScratch = (start: Point, end: Point) => {
    const nextPath = `${pathRef.current} M ${start.x} ${start.y} L ${end.x} ${end.y}`
    pathRef.current = nextPath
    setScratchPath(nextPath)
    sfx.scratch()
    markScratch(start, end)
  }

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 || activeScratchRef.current || openedRef.current) {
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    activeScratchRef.current = { pointerId: event.pointerId, point: getPoint(event) }
  }

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const activeScratch = activeScratchRef.current
    if (!activeScratch || activeScratch.pointerId !== event.pointerId || openedRef.current) {
      return
    }

    const point = getPoint(event)
    if (activeScratch.point.x === point.x && activeScratch.point.y === point.y) {
      return
    }

    event.preventDefault()
    appendScratch(activeScratch.point, point)
    activeScratch.point = point
  }

  const stopScratching = (event: PointerEvent<SVGSVGElement>) => {
    if (activeScratchRef.current?.pointerId === event.pointerId) {
      activeScratchRef.current = null
    }
  }

  const maskId = `${gift.id}-scratch-mask`
  const patternId = `${gift.id}-paper-pattern`
  const revealedPercent = Math.floor(progress)

  return (
    <article className={`gift-card${isRevealed ? ' gift-card--revealed' : ''}`}>
      <div className="gift-card__picture">
        <img
          className="gift-card__gift-image"
          src={gift.image}
          alt={isRevealed ? gift.title : ''}
          aria-hidden={!isRevealed}
        />
        {!isRevealed && (
          <svg
            className="gift-card__wrapping"
            viewBox={`0 0 ${SCRATCH_WIDTH} ${SCRATCH_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopScratching}
            onPointerCancel={stopScratching}
            onLostPointerCapture={stopScratching}
          >
            <defs>
              <pattern
                id={patternId}
                width="38"
                height="38"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M19 3 22 15 34 19 22 23 19 35 16 23 4 19 16 15z"
                  fill={gift.ribbonColor}
                  opacity=".24"
                />
              </pattern>
              <mask
                id={maskId}
                x="0"
                y="0"
                width={SCRATCH_WIDTH}
                height={SCRATCH_HEIGHT}
                maskUnits="userSpaceOnUse"
              >
                <rect
                  width={SCRATCH_WIDTH}
                  height={SCRATCH_HEIGHT}
                  fill="white"
                />
                <path
                  d={scratchPath}
                  fill="none"
                  stroke="black"
                  strokeWidth={SCRATCH_RADIUS * 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </mask>
            </defs>
            <g mask={`url(#${maskId})`}>
              <rect
                width={SCRATCH_WIDTH}
                height={SCRATCH_HEIGHT}
                fill={gift.paperColor}
              />
              <rect
                width={SCRATCH_WIDTH}
                height={SCRATCH_HEIGHT}
                fill={`url(#${patternId})`}
              />
              <path
                d="M205 0h70v320h-70zM0 126h480v68H0z"
                fill={gift.ribbonColor}
              />
              <path
                d="M240 129c-53-65-110-17-33 12m33-12c53-65 110-17 33 12"
                fill="none"
                stroke={gift.ribbonColor}
                strokeWidth="15"
                strokeLinecap="round"
              />
              <circle cx="240" cy="142" r="13" fill={gift.ribbonColor} />
              <text
                x="240"
                y="278"
                fill="white"
                fontFamily="sans-serif"
                fontSize="24"
                fontWeight="700"
                letterSpacing="4"
                textAnchor="middle"
              >
                RASCA PARA ABRIR
              </text>
            </g>
          </svg>
        )}
        {isRevealed && (
          <div className="gift-card__reveal-copy">
            <Sparkles size={18} aria-hidden="true" />
            <h3>{gift.title}</h3>
            <p>{gift.description}</p>
          </div>
        )}
      </div>
      <div className="gift-card__footer">
        {isRevealed ? (
          <p className="gift-card__opened-label">Regalo descubierto</p>
        ) : (
          <>
            <div
              className="gift-card__progress"
              role="progressbar"
              aria-label={`Papel retirado del regalo ${position}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={revealedPercent}
            >
              <span style={{ width: `${revealedPercent}%` }} />
            </div>
            <p className="gift-card__instruction">
              Rasca el papel: {revealedPercent}% descubierto
            </p>
          </>
        )}
      </div>
    </article>
  )
}

function LockedBonusCard({
  starsFound,
  totalStars,
}: {
  starsFound: number
  totalStars: number
}) {
  const chainLinks = Array.from({ length: 28 }, (_, index) => index)
  const locksRemaining = totalStars - starsFound
  const [showLockedMessage, setShowLockedMessage] = useState(false)

  return (
    <div
      className="gift-card gift-card--locked"
      role="button"
      tabIndex={0}
      aria-disabled="true"
      aria-label={`Premio extra bloqueado. ${starsFound} de ${totalStars} estrellas encontradas.`}
      onClick={() => {
        sfx.lockedRattle()
        setShowLockedMessage(true)
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          sfx.lockedRattle()
          setShowLockedMessage(true)
        }
      }}
    >
      <div className="gift-card__picture gift-card__locked-picture" aria-hidden="true">
        <div className="gift-card__locked-content">
          <span className="gift-card__locked-eyebrow">PREMIO EXTRA</span>
          <strong>Bloqueado</strong>
          <span>{starsFound} de {totalStars} estrellas encontradas</span>
        </div>
        <div className="gift-card__chains">
          {Array.from({ length: locksRemaining }, (_, chainIndex) => (
            <div
              className={`gift-card__chain gift-card__chain--${chainIndex % 2 === 0 ? 'first' : 'second'}`}
              key={chainIndex}
              style={{ top: `${((chainIndex + 1) / (locksRemaining + 1)) * 100}%` }}
            >
              {chainLinks.map((index) => (
                <Link2 key={index} size={24} strokeWidth={2.5} />
              ))}
              <LockKeyhole
                className="gift-card__chain-lock"
                size={30}
                strokeWidth={1.7}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="gift-card__footer">
        <p className="gift-card__instruction">
          Encuentra las estrellas escondidas para liberar un candado cada vez.
        </p>
        {showLockedMessage ? (
          <p className="gift-card__locked-warning" role="alert">
            Hay que encontrar todas las estrellas escondidas antes.
          </p>
        ) : null}
      </div>
    </div>
  )
}

function GiftSelection({ onBack, foundStars, starsGlow, onFindStar }: GiftSelectionProps) {
  const [openedGiftIds, setOpenedGiftIds] = useState<string[]>([])
  const headingRef = useRef<HTMLHeadingElement>(null)
  const starsFound = giftUnlockStarIds.filter((id) => foundStars.includes(id)).length
  const extraGiftUnlocked = starsFound === giftUnlockStarIds.length
  const availableGifts = extraGiftUnlocked ? [...gifts, hiddenStarsGift] : gifts
  const previousStarsRef = useRef(starsFound)

  useEffect(() => {
    if (starsFound > previousStarsRef.current) {
      if (extraGiftUnlocked) sfx.unlockAll()
      else sfx.chainBreak()
    }
    previousStarsRef.current = starsFound
  }, [starsFound, extraGiftUnlocked])

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const handleGiftOpen = (giftId: string) => {
    setOpenedGiftIds((current) =>
      current.includes(giftId) ? current : [...current, giftId],
    )
  }

  return (
    <section className="gift-selection" aria-labelledby="gift-selection-title">
      <div className="gift-selection__topline">
        <button className="gift-selection__back" type="button" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Volver al inicio</span>
        </button>
        <p className="gift-selection__count">
          {openedGiftIds.length} de {availableGifts.length} regalos descubiertos
        </p>
      </div>
      <header className="gift-selection__heading">
        <p className="gift-selection__eyebrow">
          <Gift size={15} aria-hidden="true" />
          SORPRESAS PARA TI
        </p>
        <h1 id="gift-selection-title" ref={headingRef} tabIndex={-1}>Tus regalos de Navidad</h1>
        <p>
          Mantén pulsado y arrastra el ratón, o desliza el dedo por el envoltorio.
          Retira al menos el {SCRATCH_THRESHOLD}% del papel para abrir cada regalo.
        </p>
      </header>
      {openedGiftIds.length === availableGifts.length && (
        <p className="gift-selection__all-open" role="status">
          ¡Has descubierto todos tus regalos!
        </p>
      )}
      <div className="gift-selection__grid">
        {availableGifts.map((gift, index) => (
          <GiftScratchCard
            key={gift.id}
            gift={gift}
            position={index + 1}
            onOpen={handleGiftOpen}
          />
        ))}
        {!extraGiftUnlocked && (
          <LockedBonusCard
            starsFound={starsFound}
            totalStars={giftUnlockStarIds.length}
          />
        )}
      </div>
      <div className="gift-selection__hidden-star-spot">
        <HiddenStar
          id={giftPageStarId}
          found={foundStars.includes(giftPageStarId)}
          glowing={starsGlow}
          onFind={onFindStar}
        />
      </div>
    </section>
  )
}

export default GiftSelection
