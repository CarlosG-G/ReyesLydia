import { useState } from 'react'
import { ArrowDown, ArrowRight, Gift, Heart, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ChristmasLights,
  HiddenStar,
  HiddenStarsProgress,
  MagicCursor,
  MemoryTree,
  SoundToggle,
  WishFireplace,
} from './components/ChristmasMagic'
import { playChime, readStoredList, writeStoredList } from './lib/christmasEffects'
import GiftSelection from './components/GiftSelection'
import TravelQuiz from './components/TravelQuiz'
import { hiddenStarIds, type HiddenStarId } from './content/christmas'
import './App.css'

const stars = Array.from({ length: 18 }, (_, index) => index)
const snowflakes = Array.from({ length: 34 }, (_, index) => index)
const starsStorageKey = 'reyes-lydia:hidden-stars'

function WinterMagic() {
  return (
    <div className="winter-magic" aria-hidden="true">
      <div className="winter-magic__snow">
        {snowflakes.map((flake) => (
          <span
            className="winter-magic__flake"
            key={flake}
            style={{
              left: `${(flake * 37) % 100}%`,
              animationDelay: `-${(flake * 1.7) % 22}s`,
              animationDuration: `${12 + (flake % 9)}s`,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <div className="winter-magic__caravan">
        <svg viewBox="0 0 480 126" role="presentation">
          <g transform="translate(4 4)">
            <path d="M19 76q-12-8-7-17 5 8 11 4" fill="none" stroke="#bb8a67" strokeWidth="3" />
            <path d="M28 80c12-8 15-23 27-24 13-1 14 17 26 17 11 0 12-18 25-18 13 0 15 18 28 21l8 9c-21 7-44 8-66 6l-37-1z" fill="#bb8a67" />
            <path d="M126 79c9-11 8-23 5-34-2-7 1-12 6-10 8 3 10 14 9 23l8 3q7 4 2 10l-11-1-4 14" fill="#bb8a67" />
            <path d="M36 88l-2 23m18-22 4 22m45-21-2 21m17-23 7 22" fill="none" stroke="#bb8a67" strokeLinecap="round" strokeWidth="5" />
            <path d="M66 54q2-15 17-17 13 2 15 19l11 9-10 12-29-2-11-9z" fill="#8f3442" />
            <circle cx="82" cy="31" r="8" fill="#e7b994" />
            <path d="M73 24l2-8 7 5 7-5 3 8z" fill="#e6ca9a" />
            <path d="M72 44l10 8 10-8" fill="none" stroke="#e6ca9a" strokeWidth="3" />
          </g>
          <g transform="translate(156 0)">
            <path d="M19 76q-12-8-7-17 5 8 11 4" fill="none" stroke="#d0a878" strokeWidth="3" />
            <path d="M28 80c12-8 15-23 27-24 13-1 14 17 26 17 11 0 12-18 25-18 13 0 15 18 28 21l8 9c-21 7-44 8-66 6l-37-1z" fill="#d0a878" />
            <path d="M126 79c9-11 8-23 5-34-2-7 1-12 6-10 8 3 10 14 9 23l8 3q7 4 2 10l-11-1-4 14" fill="#d0a878" />
            <path d="M36 88l-2 23m18-22 4 22m45-21-2 21m17-23 7 22" fill="none" stroke="#d0a878" strokeLinecap="round" strokeWidth="5" />
            <path d="M66 54q2-15 17-17 13 2 15 19l11 9-10 12-29-2-11-9z" fill="#2f6856" />
            <circle cx="82" cy="31" r="8" fill="#e7b994" />
            <path d="M73 24l2-8 7 5 7-5 3 8z" fill="#e6ca9a" />
            <path d="M72 44l10 8 10-8" fill="none" stroke="#e6ca9a" strokeWidth="3" />
          </g>
          <g transform="translate(308 4)">
            <path d="M19 76q-12-8-7-17 5 8 11 4" fill="none" stroke="#ad805f" strokeWidth="3" />
            <path d="M28 80c12-8 15-23 27-24 13-1 14 17 26 17 11 0 12-18 25-18 13 0 15 18 28 21l8 9c-21 7-44 8-66 6l-37-1z" fill="#ad805f" />
            <path d="M126 79c9-11 8-23 5-34-2-7 1-12 6-10 8 3 10 14 9 23l8 3q7 4 2 10l-11-1-4 14" fill="#ad805f" />
            <path d="M36 88l-2 23m18-22 4 22m45-21-2 21m17-23 7 22" fill="none" stroke="#ad805f" strokeLinecap="round" strokeWidth="5" />
            <path d="M66 54q2-15 17-17 13 2 15 19l11 9-10 12-29-2-11-9z" fill="#364b75" />
            <circle cx="82" cy="31" r="8" fill="#e7b994" />
            <path d="M73 24l2-8 7 5 7-5 3 8z" fill="#e6ca9a" />
            <path d="M72 44l10 8 10-8" fill="none" stroke="#e6ca9a" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  )
}

function App() {
  const [showQuiz, setShowQuiz] = useState(false)
  const [showGiftSelection, setShowGiftSelection] = useState(false)
  const [lightsOn, setLightsOn] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [foundStars, setFoundStars] = useState<string[]>(() =>
    readStoredList(starsStorageKey).filter((id) =>
      (hiddenStarIds as readonly string[]).includes(id),
    ),
  )
  const prefersReducedMotion = useReducedMotion()

  const findStar = (id: HiddenStarId) => {
    if (foundStars.includes(id)) return
    const next = [...foundStars, id]
    setFoundStars(next)
    writeStoredList(starsStorageKey, next)
    playChime(soundOn, 1.25)
  }

  const toggleLights = () => {
    setLightsOn((on) => !on)
    playChime(soundOn, 0.9)
  }

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    playChime(next)
  }

  return (
    <main
      className={`experience relative isolate flex min-h-[100svh] flex-col${lightsOn ? ' experience--lit' : ''}`}
    >
      <div className="experience__glow experience__glow--left" aria-hidden="true" />
      <div className="experience__glow experience__glow--right" aria-hidden="true" />
      <div className="starfield" aria-hidden="true">
        {stars.map((star) => (
          <span key={star} />
        ))}
      </div>
      <WinterMagic />
      <MagicCursor />
      <SoundToggle enabled={soundOn} onToggle={toggleSound} />

      <header className="masthead">
        <div className="brand">
          <Heart size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>NUESTRO PEQUEÑO UNIVERSO</span>
        </div>
        <span className="season">REYES <span aria-hidden="true">·</span> 2027</span>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {showGiftSelection ? (
          <motion.div
            key="gifts"
            className="gift-screen min-h-0 w-full flex-1 overflow-y-auto"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          >
            <GiftSelection
              onBack={() => {
                setShowGiftSelection(false)
                setShowQuiz(false)
              }}
            />
          </motion.div>
        ) : showQuiz ? (
          <motion.div
            key="quiz"
            className="quiz-screen"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          >
            <TravelQuiz
              onExit={() => setShowQuiz(false)}
              onRedeem={() => setShowGiftSelection(true)}
            />
          </motion.div>
        ) : (
          <motion.section
            key="welcome"
            className="welcome"
            aria-labelledby="welcome-title"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          >
            <section className="welcome__hero">
              <div className="welcome__content">
                <ChristmasLights on={lightsOn} onToggle={toggleLights} />
                <p className="eyebrow">
                  <span className="eyebrow__line" aria-hidden="true" />
                  PARA LYDIA, CON TODO MI CARIÑO
                  <span className="eyebrow__line" aria-hidden="true" />
                </p>

                <motion.div
                  className="welcome__emblem"
                  initial={prefersReducedMotion ? false : { scale: 0.86, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.2, duration: 0.7 }}
                  aria-hidden="true"
                >
                  <span className="welcome__emblem-ring">
                    <Sparkles size={27} strokeWidth={1.25} />
                  </span>
                </motion.div>

                <p className="welcome__pretitle">LYDIA, ESTE AÑO...</p>
                <h1 id="welcome-title">
                  Los Reyes han preparado
                  <br />
                  algo <em>diferente.</em>
                </h1>
                <p className="welcome__description">
                  Una pequeña historia hecha de recuerdos, sonrisas
                  <br className="desktop-break" /> y todo lo bonito que compartimos.
                </p>
                <p className="reveal-note">
                  Antes de abrir tus regalos, pongamos a prueba nuestros recuerdos.
                </p>
                <a className="welcome__scroll-link" href="#welcome-moments">
                  <span>Desliza para descubrir</span>
                  <ArrowDown size={16} aria-hidden="true" />
                </a>
                <p className="welcome__caption">
                  <span aria-hidden="true">✦</span> UNA EXPERIENCIA HECHA SOLO PARA TI <span aria-hidden="true">✦</span>
                </p>
              </div>
            </section>

            <section
              className="welcome__moments"
              id="welcome-moments"
              aria-labelledby="welcome-moments-title"
            >
              <HiddenStar id="moments" found={foundStars.includes('moments')} onFind={findStar} />
              <p className="welcome-section__eyebrow">UNA NOCHE ESPECIAL</p>
              <h2 id="welcome-moments-title">Pequeños momentos, mucha magia</h2>
              <p className="welcome-section__intro">
                He preparado un recorrido cortito para sonreír, recordar y terminar con una sorpresa.
              </p>

              <div className="welcome__cards">
                <motion.article
                  className="welcome__card"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
                >
                  <span className="welcome__card-icon" aria-hidden="true"><Heart size={21} /></span>
                  <p className="welcome__card-number">01 · LO NUESTRO</p>
                  <h3>Recuerdos compartidos</h3>
                  <p>Un paseo por algunos de esos momentos que siempre apetece volver a vivir.</p>
                </motion.article>
                <motion.article
                  className="welcome__card"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.12, duration: prefersReducedMotion ? 0 : 0.45 }}
                >
                  <span className="welcome__card-icon" aria-hidden="true"><Sparkles size={21} /></span>
                  <p className="welcome__card-number">02 · UN RETO</p>
                  <h3>Preguntas con chispa</h3>
                  <p>Unas pistas para poner a prueba la memoria. Sin presión: solo por divertirnos.</p>
                </motion.article>
                <motion.article
                  className="welcome__card"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.24, duration: prefersReducedMotion ? 0 : 0.45 }}
                >
                  <span className="welcome__card-icon" aria-hidden="true"><Gift size={21} /></span>
                  <p className="welcome__card-number">03 · LA SORPRESA</p>
                  <h3>Regalos por descubrir</h3>
                  <p>Al final te esperan unos paquetitos con una forma muy especial de abrirlos.</p>
                </motion.article>
              </div>
            </section>

            <section className="welcome__magic-section" aria-labelledby="memory-tree-title">
              <HiddenStar id="tree" found={foundStars.includes('tree')} onFind={findStar} />
              <p className="welcome-section__eyebrow">EL ÁRBOL DE LOS RECUERDOS</p>
              <h2 id="memory-tree-title" className="welcome__magic-title">
                Cada bola guarda algo para ti
              </h2>
              <MemoryTree soundOn={soundOn} />
            </section>

            <section className="welcome__wish" aria-labelledby="welcome-wish-title">
              <div className="welcome__wish-ornament" aria-hidden="true">
                <span>✦</span>
                <Sparkles size={32} strokeWidth={1.2} />
                <span>✦</span>
              </div>
              <div>
                <p className="welcome-section__eyebrow">UN DESEO DE REYES</p>
                <h2 id="welcome-wish-title">Que esta noche se quede contigo</h2>
                <p>
                  No hace falta correr. Disfruta cada pista, cada recuerdo y cada pequeño detalle.
                  Esta historia está hecha pensando en ti.
                </p>
              </div>
            </section>

            <section className="welcome__magic-section" aria-labelledby="fireplace-title">
              <HiddenStar id="fireplace" found={foundStars.includes('fireplace')} onFind={findStar} />
              <p className="welcome-section__eyebrow">LA CHIMENEA DE LOS DESEOS</p>
              <h2 id="fireplace-title" className="welcome__magic-title">
                Pide un deseo y deja que vuele
              </h2>
              <WishFireplace soundOn={soundOn} />
            </section>

            <HiddenStarsProgress found={foundStars.length} total={hiddenStarIds.length} />

            <section
              className="welcome__finale"
              id="welcome-finale"
              aria-labelledby="welcome-finale-title"
            >
              <p className="welcome-section__eyebrow">CUANDO TÚ QUIERAS</p>
              <h2 id="welcome-finale-title">¿Lista para empezar la aventura?</h2>
              <p>Los Reyes ya están preparados. Tu primera pista te espera.</p>
              <motion.button
                className="welcome__button"
                type="button"
                onClick={() => setShowQuiz(true)}
                whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.025 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              >
                <span>Empezar el quiz</span>
                <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
              </motion.button>
            </section>
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="footnote">
        <span>HECHO CON AMOR</span>
        <span className="footnote__heart" aria-hidden="true">♥</span>
        <span>PARA COMPARTIR JUNTOS</span>
      </footer>
    </main>
  )
}

export default App
