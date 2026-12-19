import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Plane, Play, RotateCcw, Sparkles } from 'lucide-react'
import { airTrips } from '../content/trips'
import './TravelQuiz.css'

const ANSWER_CHOICES = [3, 4, 2]
const SECOND_ANSWER_CHOICES = ['Canarias', 'Marruecos', 'Polonia']
const BIG_BEN_ANSWER_CHOICES = ['Polonia', 'Marruecos', 'Canarias', 'Ninguna']
const PRAGUE_ANSWER_CHOICES = [
  'Polonia',
  'Marruecos',
  'Canarias',
  'Ninguna de las anteriores',
]
const GIFT_MEMORIES = [
  {
    title: 'Praga',
    src: '/assets/trips/praga-viena-01.svg',
    alt: 'Imagen provisional 1 de nuestro viaje a Praga y Viena',
  },
  {
    title: 'Viena',
    src: '/assets/trips/praga-viena-02.svg',
    alt: 'Imagen provisional 2 de nuestro viaje a Praga y Viena',
  },
  {
    title: 'Praga y Viena',
    src: '/assets/trips/praga-viena-03.svg',
    alt: 'Imagen provisional 3 de nuestro viaje a Praga y Viena',
  },
]
const RETRY_TAP_TARGET = 10
const RETRY_WINDOW_MS = 3000

type QuizStage =
  | 'question'
  | 'trips'
  | 'destination'
  | 'big-ben'
  | 'prize'
  | 'failure'

interface TravelQuizProps {
  onExit: () => void
  onRedeem: () => void
}

function TravelQuiz({ onExit, onRedeem }: TravelQuizProps) {
  const [stage, setStage] = useState<QuizStage>('question')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [retryTapCount, setRetryTapCount] = useState(0)
  const [videoPlaceholderVisible, setVideoPlaceholderVisible] = useState(false)
  const failureScreenRef = useRef<HTMLElement>(null)
  const retryTapCountRef = useRef(0)
  const retryTimerRef = useRef<number | null>(null)
  const answerChoices =
    questionIndex === 0
      ? ANSWER_CHOICES
      : questionIndex === 1
        ? SECOND_ANSWER_CHOICES
        : questionIndex === 2
          ? BIG_BEN_ANSWER_CHOICES
          : PRAGUE_ANSWER_CHOICES

  useEffect(() => {
    if (stage === 'failure') {
      failureScreenRef.current?.focus()
    }
  }, [stage])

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
      setStage('question')
    }
  }

  const handleFailureKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.repeat ||
      (event.key !== 'Enter' && event.key !== ' ')
    ) {
      return
    }

    event.preventDefault()
    handleRetryTap()
  }

  const handleAnswer = (answer: number | string) => {
    const correctAnswer =
      questionIndex === 0
        ? 3
        : questionIndex < 3
          ? 'Canarias'
          : 'Ninguna de las anteriores'

    if (answer === correctAnswer) {
      setStage(
        questionIndex === 0
          ? 'trips'
          : questionIndex === 1
            ? 'destination'
            : questionIndex === 2
              ? 'big-ben'
              : 'prize',
      )
      return
    }

    retryTapCountRef.current = 0
    setRetryTapCount(0)
    setStage('failure')
  }

  const handleNextQuestion = () => {
    setQuestionIndex((index) => index + 1)
    setStage('question')
  }

  const handleRestart = () => {
    setQuestionIndex(0)
    setVideoPlaceholderVisible(false)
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
              handleRetryTap()
            }
          }}
          onKeyDown={handleFailureKeyDown}
        >
          <svg
            className="travel-quiz__cracks"
            viewBox="0 0 400 800"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M206 0 181 94l43 49-58 82 48 69-69 82 44 66-54 88 28 72-36 98" />
            <path d="m181 94-83-33m126 82 89-58m-147 140-93 20m141 49 99-20m-168 102-94-48m138 114 87 36m-141 52-83 12m111 60 79 42" />
            <path d="m224 143 31 50-42 34m-69 100 48 16-6 55m-49 93 35-5 24 48m-52 82 47-8 9 37" />
          </svg>

          <div className="travel-quiz__failure-content">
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
              {questionIndex === 3 && (
                <figure className="travel-quiz__question-photo">
                  <img
                    src="/assets/trips/praga-tren.svg"
                    alt="Imagen provisional de un tren durante nuestro viaje a Praga"
                  />
                  <figcaption>Imagen provisional: falta añadir la foto real.</figcaption>
                </figure>
              )}
              <h1 id="travel-quiz-title">
                {questionIndex === 0
                  ? '¿Cuántos viajes hemos hecho en avión durante 2026?'
                  : questionIndex === 1
                    ? '¿Cuál fue el segundo destino de nuestros viajes de 2026?'
                    : questionIndex === 2
                      ? 'Este año, ¿dónde hemos visto una réplica del Big Ben? (en persona)'
                      : 'Esta foto, ¿dónde crees que me la hice?'}
              </h1>
              <p className="travel-quiz__hint">
                {questionIndex === 0
                  ? 'Elige una respuesta para descubrir nuestros destinos.'
                  : questionIndex === 1
                    ? 'Marruecos fue el primero y Polonia el último. ¿Cuál quedó entre ambos?'
                    : questionIndex === 2
                      ? 'Elige el lugar donde la vimos en persona.'
                      : 'Elige dónde crees que se hizo la foto del tren.'}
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
                  <h1 id="travel-quiz-title">
                    Tres viajes, tres recuerdos por descubrir.
                  </h1>
                  <p className="travel-quiz__hint">
                    Hemos volado a Marruecos, Canarias y Polonia. Estas ilustraciones
                    son provisionales: pronto podremos cambiarlas por nuestras fotos.
                  </p>
                  <div className="travel-quiz__trips">
                    {airTrips.map((trip, tripIndex) => (
                      <article
                        className="travel-quiz__trip"
                        key={trip.id}
                        aria-labelledby={`trip-${trip.id}`}
                      >
                        <div className="travel-quiz__trip-heading">
                          <span className="travel-quiz__trip-number">
                            {String(tripIndex + 1).padStart(2, '0')}
                          </span>
                          <h2 id={`trip-${trip.id}`}>{trip.name}</h2>
                        </div>
                        <div className="travel-quiz__photos">
                          {trip.photos.map((photo) => (
                            <figure className="travel-quiz__photo" key={photo.src}>
                              <img src={photo.src} alt={photo.alt} loading="lazy" />
                              <figcaption>Imagen de prueba</figcaption>
                            </figure>
                          ))}
                        </div>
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
                  <h1 id="travel-quiz-title">¡Exacto, fue Canarias!</h1>
                  <p className="travel-quiz__hint">
                    Canarias fue la parada entre Marruecos y Polonia.
                  </p>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={handleNextQuestion}
                  >
                    <span>Siguiente pregunta</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : stage === 'big-ben' ? (
                <>
                  <span className="travel-quiz__icon" aria-hidden="true">
                    <Sparkles size={24} strokeWidth={1.5} />
                  </span>
                  <p className="travel-quiz__eyebrow">¡RESPUESTA CORRECTA!</p>
                  <h1 id="travel-quiz-title">¡La réplica estaba en Canarias!</h1>
                  <p className="travel-quiz__hint">
                    Fue cerca de un casino, en lo que entonces era un centro comercial,
                    justo antes de hacer la actividad de los buggies.
                  </p>
                  <article className="travel-quiz__memory-card">
                    <figure>
                      <img
                        src="/assets/trips/big-ben-canarias.svg"
                        alt="Ilustración provisional de una réplica del Big Ben en Canarias"
                      />
                      <figcaption>Imagen provisional: falta añadir la foto real.</figcaption>
                    </figure>
                    <div className="travel-quiz__memory-copy">
                      <p className="travel-quiz__eyebrow">LUGAR EXACTO PENDIENTE</p>
                      <h2>Cerca del casino, en el antiguo centro comercial</h2>
                      <p>La vimos justo antes de hacer los buggies.</p>
                    </div>
                  </article>
                  <button
                    className="travel-quiz__restart"
                    type="button"
                    onClick={() => setVideoPlaceholderVisible(true)}
                  >
                    <Play size={16} aria-hidden="true" />
                    <span>Ver vídeo de los buggies</span>
                  </button>
                  {videoPlaceholderVisible && (
                    <p className="travel-quiz__video-placeholder" role="status">
                      Vídeo pendiente de añadir. Cuando compartas el archivo, lo conecto aquí.
                    </p>
                  )}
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
                  <h1 id="travel-quiz-title">
                    ¡Enhorabuena, has desbloqueado el regalo!
                  </h1>
                  <p className="travel-quiz__hint">
                    Tres recuerdos de nuestro viaje a Praga y Viena.
                  </p>
                  <div className="travel-quiz__trips">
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
                            <img src={memory.src} alt={memory.alt} />
                            <figcaption>Imagen provisional</figcaption>
                          </figure>
                        </div>
                      </article>
                    ))}
                  </div>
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
