import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ArrowLeft, Gift, Sparkles } from 'lucide-react'
import './GiftSelection.css'

interface GiftItem {
  id: string
  title: string
  description: string
  image: string
  paperColor: string
  ribbonColor: string
}

interface GiftSelectionProps {
  onBack: () => void
}

interface Point {
  x: number
  y: number
}

const SCRATCH_WIDTH = 480
const SCRATCH_HEIGHT = 320
const GRID_COLUMNS = 20
const GRID_ROWS = 12
const SCRATCH_RADIUS = 44
const SCRATCH_THRESHOLD = 0.5

const gifts: GiftItem[] = [
  {
    id: 'spa-capilar',
    title: 'Spa capilar',
    description:
      'Una sesión de spa capilar con masaje craneal, chorritos de agua y mucha relajación.',
    image: '/assets/gifts/spa-capilar.svg',
    paperColor: '#a8324b',
    ribbonColor: '#f0d7a2',
  },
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
]

function GiftScratchCard({
  gift,
  onOpen,
}: {
  gift: GiftItem
  onOpen: (giftId: string) => void
}) {
  const [scratchPath, setScratchPath] = useState('')
  const [progress, setProgress] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const pathRef = useRef('')
  const previousPointRef = useRef<Point | null>(null)
  const scratchedCellsRef = useRef(new Set<number>())
  const openedRef = useRef(false)
  const manualScratchCountRef = useRef(0)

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
    const coverageRadius = SCRATCH_RADIUS + Math.hypot(cellWidth, cellHeight) / 2

    for (let step = 0; step <= steps; step += 1) {
      const ratio = step / steps
      const x = start.x + (end.x - start.x) * ratio
      const y = start.y + (end.y - start.y) * ratio
      const minColumn = Math.max(0, Math.floor((x - coverageRadius) / cellWidth))
      const maxColumn = Math.min(
        GRID_COLUMNS - 1,
        Math.floor((x + coverageRadius) / cellWidth),
      )
      const minRow = Math.max(0, Math.floor((y - coverageRadius) / cellHeight))
      const maxRow = Math.min(
        GRID_ROWS - 1,
        Math.floor((y + coverageRadius) / cellHeight),
      )

      for (let row = minRow; row <= maxRow; row += 1) {
        for (let column = minColumn; column <= maxColumn; column += 1) {
          const centerX = (column + 0.5) * cellWidth
          const centerY = (row + 0.5) * cellHeight
          if (Math.hypot(centerX - x, centerY - y) <= coverageRadius) {
            scratchedCellsRef.current.add(row * GRID_COLUMNS + column)
          }
        }
      }
    }

    const nextProgress =
      scratchedCellsRef.current.size / (GRID_COLUMNS * GRID_ROWS)
    setProgress(nextProgress)

    if (nextProgress >= SCRATCH_THRESHOLD && !openedRef.current) {
      openedRef.current = true
      setIsRevealed(true)
      onOpen(gift.id)
    }
  }

  const appendScratch = (start: Point, end: Point) => {
    const nextPath = `${pathRef.current} M ${start.x} ${start.y} L ${end.x} ${end.y}`
    pathRef.current = nextPath
    setScratchPath(nextPath)
    markScratch(start, end)
  }

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (openedRef.current) {
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = getPoint(event)
    previousPointRef.current = point
    appendScratch(point, point)
  }

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const previousPoint = previousPointRef.current
    if (!previousPoint || openedRef.current) {
      return
    }

    event.preventDefault()
    const point = getPoint(event)
    appendScratch(previousPoint, point)
    previousPointRef.current = point
  }

  const stopScratching = () => {
    previousPointRef.current = null
  }

  const handleAccessibleScratch = () => {
    if (openedRef.current) {
      return
    }

    const index = manualScratchCountRef.current
    manualScratchCountRef.current += 1
    const y = 42 + (index % 5) * 58
    appendScratch({ x: 30, y }, { x: SCRATCH_WIDTH - 30, y })
  }

  const maskId = `${gift.id}-scratch-mask`
  const patternId = `${gift.id}-paper-pattern`
  const revealedPercent = Math.min(100, Math.round(progress * 100))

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
                  strokeWidth="82"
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
              aria-label={`Papel retirado del regalo ${gift.title}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={revealedPercent}
            >
              <span style={{ width: `${revealedPercent}%` }} />
            </div>
            <p className="gift-card__instruction">
              Rasca el papel: {revealedPercent}% descubierto
            </p>
            <button
              className="gift-card__keyboard-scratch"
              type="button"
              onClick={handleAccessibleScratch}
            >
              Rascar envoltorio
            </button>
          </>
        )}
      </div>
    </article>
  )
}

function GiftSelection({ onBack }: GiftSelectionProps) {
  const [openedGiftIds, setOpenedGiftIds] = useState<string[]>([])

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
          {openedGiftIds.length} de {gifts.length} regalos descubiertos
        </p>
      </div>
      <header className="gift-selection__heading">
        <p className="gift-selection__eyebrow">
          <Gift size={15} aria-hidden="true" />
          SORPRESAS PARA TI
        </p>
        <h1 id="gift-selection-title">Tus regalos de Navidad</h1>
        <p>
          Elige todos los regalos que quieras. Pasa el dedo por la pantalla o rasca
          con el ratón para quitar el papel.
        </p>
      </header>
      {openedGiftIds.length === gifts.length && (
        <p className="gift-selection__all-open" role="status">
          ¡Has descubierto todos tus regalos!
        </p>
      )}
      <div className="gift-selection__grid">
        {gifts.map((gift) => (
          <GiftScratchCard
            key={gift.id}
            gift={gift}
            onOpen={handleGiftOpen}
          />
        ))}
      </div>
    </section>
  )
}

export default GiftSelection
