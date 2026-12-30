import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Plane, RotateCcw, Sparkles } from 'lucide-react'
import { airTrips } from '../content/trips'
import FramedPhoto from './FramedPhoto'
import { hapticTap } from '../lib/haptics'
import { sfx } from '../lib/sfx'
import './TravelQuiz.css'

const ANSWER_CHOICES = [3, 4, 2]
const SECOND_ANSWER_CHOICES = ['Canarias', 'Marruecos', 'Polonia']
const AIRESUR_ANSWER_CHOICES = ['Canarias', 'Sevilla', 'Marruecos', 'Polonia']
const TRAIN_ANSWER = 'Poznań'
const TRAIN_ANSWER_CHOICES = ['Wrocław', 'Cracovia', TRAIN_ANSWER, 'Varsovia']
const GIFT_MEMORIES = [
  {
    title: 'Los dos en el tren',
    src: '/assets/trips/polonia-tren-espejo.jpg',
    alt: 'Carlos y Lidia haciéndose una foto en el espejo del tren en Polonia',
    caption: 'Los dos, rumbo a Poznań.',
  },
  {
    title: 'Yo también caí',
    src: '/assets/trips/polonia-tren-dormido.jpg',
    alt: 'Carlos dormido en su asiento del tren en Polonia',
    caption: 'Aguantando como un campeón… hasta que me dormí.',
  },
]
const RETRY_TAP_TARGET = 10
const RETRY_WINDOW_MS = 3000
const MAX_IMPACTS = 12
// Shattered-glass impact: jagged rays from the hit point plus a broken inner ring.
const IMPACT_RAYS =
  'M0 0 6-14 4-27 10-46M0 0 15-6 28-3 47-12M0 0 13 9 21 22 38 31M0 0 2 15-5 29 0 48M0 0-12 10-24 14-41 27M0 0-14-2-29 4-48-3M0 0-8-12-20-20-30-37M10-46 18-40M28-3 34 6M21 22 30 18M-5 29-14 36M-24 14-27 25M-29 4-36-6M-20-20-11-28'
const IMPACT_RING = 'M-8-3 0-9 9-4 10 5 2 10-7 7Z'

interface Impact {
  id: number
  x: number
  y: number
  rotation: number
  size: number
}

type QuizStage =
  | 'question'
  | 'trips'
  | 'destination'
  | 'airesur'
  | 'prize'
  | 'failure'

interface TravelQuizProps {
  onExit: () => void
  onRedeem: () => void
  extraPrizeUnlocked?: boolean
}

function TravelQuiz({
  onExit,
  onRedeem,
  extraPrizeUnlocked = false,
}: TravelQuizProps) {
  const [stage, setStage] = useState<QuizStage>('question')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [retryTapCount, setRetryTapCount] = useState(0)
  const [impacts, setImpacts] = useState<Impact[]>([])
  const impactIdRef = useRef(0)
  const failureScreenRef = useRef<HTMLElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const retryTapCountRef = useRef(0)
  const retryTimerRef = useRef<number | null>(null)
  const answerChoices =
    questionIndex === 0
      ? ANSWER_CHOICES
      : questionIndex === 1
        ? SECOND_ANSWER_CHOICES
        : questionIndex === 2
          ? AIRESUR_ANSWER_CHOICES
          : TRAIN_ANSWER_CHOICES

  useEffect(() => {
    if (stage === 'failure') {
      failureScreenRef.current?.focus()
    } else {
      stageHeadingRef.current?.focus()
    }
  }, [stage, questionIndex])

  useEffect(
    () => () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current)
      }
    },
    [],
  )

  const clearRetryTimer = () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
  }

  const shatterAt = (xPercent: number, yPercent: number) => {
    impactIdRef.current += 1
    const impact: Impact = {
      id: impactIdRef.current,
      x: xPercent,
      y: yPercent,
      rotation: Math.round(Math.random() * 360),
      size: 5.5 + Math.random() * 3,
    }
    setImpacts((current) => [...current, impact].slice(-MAX_IMPACTS))
    sfx.glassCrack(retryTapCountRef.current + 1)

    const screen = failureScreenRef.current
    if (!screen || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const intensity = 3 + retryTapCountRef.current * 0.9
    const offsets = [
      [-1, 0.4, -1.5],
      [0.9, -0.6, 1.2],
      [-0.7, 0.8, -0.8],
      [0.5, -0.3, 0.6],
      [0, 0, 0],
    ]
    const keyframes = offsets.map(([x, y, r]) => ({
      transform: `translate(${x * intensity}px, ${y * intensity}px) rotate(${r * 0.35}deg)`,
    }))
    for (const layer of screen.querySelectorAll<HTMLElement | SVGElement>('[data-shake]')) {
      layer.animate?.(keyframes, { duration: 320, easing: 'cubic-bezier(.36,.07,.19,.97)' })
    }
  }

  const handleRetryTap = () => {
    if (retryTimerRef.current === null) {
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null
        retryTapCountRef.current = 0
        setRetryTapCount(0)
      }, RETRY_WINDOW_MS)
    }

    const nextCount = retryTapCountRef.current + 1
    retryTapCountRef.current = nextCount
    setRetryTapCount(nextCount)

    if (nextCount === RETRY_TAP_TARGET) {
      clearRetryTimer()
      retryTapCountRef.current = 0
      setRetryTapCount(0)
      setImpacts([])
      sfx.quizRecover()
      setStage('question')
    }
  }

  const handleFailureKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault()
      return
    }

    if (
      event.repeat ||
      (event.key !== 'Enter' && event.key !== ' ')
    ) {
      return
    }

    event.preventDefault()
    hapticTap(event.currentTarget)
    shatterAt(20 + Math.random() * 60, 15 + Math.random() * 70)
    handleRetryTap()
  }

  const handleAnswer = (answer: number | string) => {
    const correctAnswer =
      questionIndex === 0
        ? 3
        : questionIndex === 1
          ? 'Canarias'
          : questionIndex === 2
            ? 'Sevilla'
            : TRAIN_ANSWER

    if (answer === correctAnswer) {
      if (questionIndex === 3) sfx.quizPrize()
      else sfx.quizCorrect()
      setStage(
        questionIndex === 0
          ? 'trips'
          : questionIndex === 1
            ? 'destination'
            : questionIndex === 2
              ? 'airesur'
              : 'prize',
      )
      return
    }

    retryTapCountRef.current = 0
    setRetryTapCount(0)
    sfx.quizWrong()
    setStage('failure')
  }

  const handleNextQuestion = () => {
    sfx.whoosh()
    setQuestionIndex((index) => index + 1)
    setStage('question')
  }

  const handleRestart = () => {
    sfx.whooshBack()
    setQuestionIndex(0)
    setStage('question')
  }

  return (
    <section className="travel-quiz" aria-labelledby="travel-quiz-title">
      {stage === 'failure' ? (
        <section
          ref={failureScreenRef}
          className="travel-quiz__failure"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="failure-title"
          aria-describedby="failure-instructions"
          tabIndex={0}
          onPointerDown={(event) => {
            if (event.button === 0) {
              const rect = event.currentTarget.getBoundingClientRect()
              shatterAt(
                rect.width ? ((event.clientX - rect.left) / rect.width) * 100 : 50,
                rect.height ? ((event.clientY - rect.top) / rect.height) * 100 : 50,
              )
              handleRetryTap()
            }
          }}
          onPointerUp={(event) => {
            // pointerup (not pointerdown) grants user activation on touch, which haptics require.
            if (event.button === 0) {
              hapticTap(event.currentTarget)
            }
          }}
          onKeyDown={handleFailureKeyDown}
        >
          <svg
            className="travel-quiz__cracks"
            data-shake
            viewBox="0 0 400 800"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M206 0 181 94l43 49-58 82 48 69-69 82 44 66-54 88 28 72-36 98" />
            <path d="m181 94-83-33m126 82 89-58m-147 140-93 20m141 49 99-20m-168 102-94-48m138 114 87 36m-141 52-83 12m111 60 79 42" />
            <path d="m224 143 31 50-42 34m-69 100 48 16-6 55m-49 93 35-5 24 48m-52 82 47-8 9 37" />
          </svg>

          <div className="travel-quiz__impacts" data-shake aria-hidden="true">
            {impacts.map((impact) => (
              <span
                key={impact.id}
                className="travel-quiz__impact"
                style={{
                  left: `${impact.x}%`,
                  top: `${impact.y}%`,
                  width: `${impact.size}rem`,
                  transform: `translate(-50%, -50%) rotate(${impact.rotation}deg)`,
                }}
              >
                <svg viewBox="-50 -50 100 100">
                  <path d={IMPACT_RAYS} />
                  <path className="travel-quiz__impact-ring" d={IMPACT_RING} />
                </svg>
              </span>
            ))}
          </div>

          <div className="travel-quiz__failure-content" data-shake>
            <span className="travel-quiz__failure-icon" aria-hidden="true">
              <Plane size={24} strokeWidth={1.5} />
            </span>
            <p className="travel-quiz__eyebrow">SEÑAL INTERRUMPIDA</p>
            <h1 id="failure-title">¡Has fallado esta vez!</h1>
            <p className="travel-quiz__failure-copy">
              La pantalla se ha agrietado. Recupera la señal para intentarlo de nuevo.
            </p>
            <p id="failure-instructions" className="travel-quiz__retry-instructions">
              Pulsa o toca cualquier parte 10 veces en menos de 3 segundos.
              Con teclado, enfoca esta pantalla y pulsa Enter o espacio 10 veces.
            </p>
            <div
              className="travel-quiz__retry-meter"
              role="progressbar"
              aria-label="Progreso para reintentar"
              aria-valuemin={0}
              aria-valuemax={RETRY_TAP_TARGET}
              aria-valuenow={retryTapCount}
            >
              <span style={{ width: `${(retryTapCount / RETRY_TAP_TARGET) * 100}%` }} />
            </div>
            <p className="travel-quiz__retry-count" role="status" aria-live="polite">
              {retryTapCount} de {RETRY_TAP_TARGET} toques
            </p>
          </div>
        </section>
      ) : (
        <>
          <div className="travel-quiz__topline">
            <button
              className="travel-quiz__back"
              type="button"
              onClick={onExit}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              <span>Volver al inicio</span>
            </button>
            <p className="travel-quiz__eyebrow">UN RECUERDO DE 2026</p>
          </div>

          {stage === 'question' ? (
            <div className="travel-quiz__question">
              <span className="travel-quiz__icon" aria-hidden="true">
                <Plane size={24} strokeWidth={1.5} />
              </span>
              <p className="travel-quiz__eyebrow">PON A PRUEBA TU MEMORIA</p>
              {questionIndex === 2 && (
                <figure className="travel-quiz__question-photo">
                  <FramedPhoto
                    src="/assets/trips/sevilla-airesur.jpg"
                    alt="Una ballena y unos delfines gigantes colgando del techo de un centro comercial"
                  />
                </figure>
              )}
              {questionIndex === 3 && (
                <figure className="travel-quiz__question-photo">
                  <FramedPhoto
                    src="/assets/trips/praga-tren.jpg"
                    alt="Lidia con cara de dormida sentada en un tren"
                  />
                </figure>
              )}
              <h1 id="travel-quiz-title" ref={stageHeadingRef} tabIndex={-1}>
                {questionIndex === 0
                  ? '¿Cuántos viajes hemos hecho en avión durante 2026?'
                  : questionIndex === 1
                    ? '¿Cuál fue el segundo destino de nuestros viajes de 2026?'
                    : questionIndex === 2
                      ? '¿Dónde vimos esto?'
                      : '¿Dónde ibas con esa cara de dormida?'}
              </h1>
              <p className="travel-quiz__hint">
                {questionIndex === 0
                  ? 'Elige una respuesta para descubrir nuestros destinos.'
                  : questionIndex === 1
                    ? 'Marruecos fue el primero y Polonia el último. ¿Cuál quedó entre ambos?'
                    : questionIndex === 2
                      ? 'Una ballena y unos delfines colgando del techo. ¿Te suena?'
                      : 'Elige dónde crees que ibas en ese tren.'}
              </p>
              <div
                className={`travel-quiz__answers${questionIndex === 3 ? ' travel-quiz__answers--final' : ''}`}
                aria-label="Respuestas posibles"
              >
                {answerChoices.map((answer) => (
                  <button
                    className={`travel-quiz__answer${typeof answer === 'string' ? ' travel-quiz__answer--text' : ''}`}
                    key={answer}
                    type="button"
                    aria-label={
                      typeof answer === 'number'
                        ? `${answer} ${answer === 1 ? 'viaje' : 'viajes'} en avión`
                        : answer
                    }
                    onClick={() => handleAnswer(answer)}
                  >
                    <span className="travel-quiz__answer-number">{answer}</span>
                    {typeof answer === 'number' && (
                      <span className="travel-quiz__answer-label">
                        {answer === 1 ? 'viaje' : 'viajes'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="travel-quiz__results">
              {stage === 'trips' ? (
                <>
                  <span className="travel-quiz__icon" aria-hidden="true">
                    <Sparkles size={24} strokeWidth={1.5} />
                  </span>
                  <p className="travel-quiz__eyebrow">¡RESPUESTA CORRECTA!</p>
                  <h1 id="travel-quiz-title" ref={stageHeadingRef} tabIndex={-1}>
                    Tres viajes, tres recuerdos por descubrir.
                  </h1>
                  <p className="travel-quiz__hint">
                    Hemos volado a Marruecos, Canarias y Polonia. Y sí, hay fotos
                    de los tres.
                  </p>
                  <div className="travel-quiz__trips travel-quiz__trips--mosaic">
                    {airTrips.map((trip) => (
                      <article
                        className="travel-quiz__trip travel-quiz__trip--photo"
                        data-destination={trip.id}
                        key={trip.id}
                        aria-label={trip.name}
                      >
                        <FramedPhoto
                          frameClassName="travel-quiz__trip-photo"
                          src={trip.photos[0].src}
                          alt={trip.photos[0].alt}
                        />
                      </article>
                    ))}
                  </div>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={handleNextQuestion}
                  >
                    <span>Siguiente pregunta</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : stage === 'destination' ? (
                <>
                  <span className="travel-quiz__icon" aria-hidden="true">
                    <Sparkles size={24} strokeWidth={1.5} />
                  </span>
                  <p className="travel-quiz__eyebrow">¡RESPUESTA CORRECTA!</p>
                  <h1 id="travel-quiz-title" ref={stageHeadingRef} tabIndex={-1}>
                    ¡Exacto, fue Canarias!
                  </h1>
                  <p className="travel-quiz__hint">
                    Canarias fue la parada entre Marruecos y Polonia.
                  </p>
                  <article className="travel-quiz__memory-card">
                    <figure>
                      <video
                        src="/assets/trips/lidia-canarias.mp4"
                        controls
                        playsInline
                        aria-label="Vídeo de Lidia haciendo el tonto en Canarias"
                      />
                      <figcaption>Haciendo el tonto en Canarias.</figcaption>
                    </figure>
                  </article>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={handleNextQuestion}
                  >
                    <span>Siguiente pregunta</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : stage === 'airesur' ? (
                <>
                  <span className="travel-quiz__icon" aria-hidden="true">
                    <Sparkles size={24} strokeWidth={1.5} />
                  </span>
                  <p className="travel-quiz__eyebrow">¡RESPUESTA CORRECTA!</p>
                  <h1 id="travel-quiz-title" ref={stageHeadingRef} tabIndex={-1}>
                    ¡Era en Sevilla!
                  </h1>
                  <p className="travel-quiz__hint">
                    La ballena y los delfines colgando del techo eran de Airesur.
                  </p>
                  <article className="travel-quiz__memory-card">
                    <figure>
                      <FramedPhoto
                        src="/assets/trips/sevilla-airesur.jpg"
                        alt="Una ballena y unos delfines gigantes colgando del techo de Airesur, en Sevilla"
                      />
                      <figcaption>Airesur, Sevilla.</figcaption>
                    </figure>
                    <div className="travel-quiz__memory-copy">
                      <p className="travel-quiz__eyebrow">AIRESUR</p>
                      <h2>En Sevilla, no en Canarias</h2>
                      <p>La ballena nos delató.</p>
                    </div>
                  </article>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={handleNextQuestion}
                  >
                    <span>Siguiente pregunta</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <span className="travel-quiz__icon" aria-hidden="true">
                    <Sparkles size={24} strokeWidth={1.5} />
                  </span>
                  <p className="travel-quiz__eyebrow">REGALO DE NAVIDAD</p>
                  <h1 id="travel-quiz-title" ref={stageHeadingRef} tabIndex={-1}>
                    ¡Enhorabuena, has desbloqueado el regalo!
                  </h1>
                  <p className="travel-quiz__hint">
                    Dos recuerdos de nuestro viaje a Poznań.
                  </p>
                  <div className="travel-quiz__trips travel-quiz__trips--gift">
                    {GIFT_MEMORIES.map((memory, index) => (
                      <article
                        className="travel-quiz__trip"
                        key={memory.src}
                        aria-labelledby={`gift-memory-${index}`}
                      >
                        <div className="travel-quiz__trip-heading">
                          <span className="travel-quiz__trip-number">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <h2 id={`gift-memory-${index}`}>{memory.title}</h2>
                        </div>
                        <div className="travel-quiz__photos">
                          <figure className="travel-quiz__photo">
                            <FramedPhoto src={memory.src} alt={memory.alt} />
                            <figcaption>{memory.caption}</figcaption>
                          </figure>
                        </div>
                      </article>
                    ))}
                  </div>
                  {extraPrizeUnlocked ? (
                    <article
                      className="travel-quiz__bonus"
                      aria-labelledby="travel-quiz-bonus-title"
                    >
                      <span className="travel-quiz__bonus-icon" aria-hidden="true">
                        <Sparkles size={24} strokeWidth={1.5} />
                      </span>
                      <p className="travel-quiz__eyebrow">PREMIO EXTRA EN CAMINO</p>
                      <h2 id="travel-quiz-bonus-title">¡Has encontrado las tres estrellas!</h2>
                      <p>
                        Encuentra la última estrella al final de tus regalos para liberar el último
                        candado de la tarjeta extra.
                      </p>
                    </article>
                  ) : null}
                  <button
                    className="travel-quiz__redeem"
                    type="button"
                    onClick={onRedeem}
                  >
                    Click para canjear premio
                  </button>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={handleRestart}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    <span>Volver a jugar</span>
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default TravelQuiz
