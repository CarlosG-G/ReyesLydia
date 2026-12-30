import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Gift, Heart, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ChristmasLights,
  ChristmasMusic,
  HiddenStar,
  HiddenStarsProgress,
  MagicCursor,
  MemoryTree,
  SoundToggle,
  StarWishPopup,
  WishFireplace,
} from './components/ChristmasMagic'
import {
  playChime,
  playStarPickup,
  readStoredList,
  writeStoredList,
} from './lib/christmasEffects'
import { setSfxEnabled, sfx } from './lib/sfx'
import GiftSelection from './components/GiftSelection'
import OurStory from './components/OurStory'
import PhotoGallery from './components/PhotoGallery'
import FestiveLights from './components/FestiveLights'
import PhotoLightbox from './components/PhotoLightbox'
import RoyalCaravan from './components/RoyalCaravan'
import { memories } from './content/memories'
import TravelQuiz from './components/TravelQuiz'
import {
  giftPageStarId,
  giftUnlockStarIds,
  hiddenStarIds,
  type HiddenStarId,
} from './content/christmas'
import christmasTree from './assets/christmas-tree.svg'
import './App.css'

const stars = Array.from({ length: 18 }, (_, index) => index)
const snowflakes = Array.from({ length: 34 }, (_, index) => index)
const starsStorageKey = 'reyes-lydia:hidden-stars'
const validStarIds: readonly string[] = giftUnlockStarIds

const loveBurstDurationMs = 6500
const heartPath =
  'M100 178C56 146 14 112 14 66 14 36 37 14 64 14c16 0 29 8 36 21 7-13 20-21 36-21 27 0 50 22 50 52 0 46-42 80-86 112z'

function LoveHeartHalf({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`love-burst__half love-burst__half--${side}`}>
      <svg viewBox="0 0 200 192" role="presentation" focusable="false">
        <defs>
          <radialGradient id={`love-heart-${side}`} cx="38%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ff6b7d" />
            <stop offset="0.55" stopColor="#e0213f" />
            <stop offset="1" stopColor="#8e0f24" />
          </radialGradient>
        </defs>
        <path d={heartPath} fill={`url(#love-heart-${side})`} />
        <path d="M52 40q-20 6-22 30" fill="none" stroke="#ffc2ca" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      </svg>
    </div>
  )
}

function LoveBurst() {
  return (
    <div className="love-burst" role="status" data-love-burst>
      <div className="love-burst__stage">
        <p className="love-burst__message">
          <span className="love-burst__title">Te quiero</span>
          <span className="love-burst__subtitle">Lydia, eres mi regalo favorito de cada día</span>
        </p>
        <div className="love-burst__heart" aria-hidden="true">
          <LoveHeartHalf side="left" />
          <LoveHeartHalf side="right" />
        </div>
      </div>
    </div>
  )
}

function WinterMagic() {
  const prefersReducedMotion = useReducedMotion()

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
            ?
          </span>
        ))}
      </div>
      {prefersReducedMotion ? null : <RoyalCaravan />}
    </div>
  )
}

function App() {
  const [showQuiz, setShowQuiz] = useState(false)
  const [showGiftSelection, setShowGiftSelection] = useState(false)
  const [lightsOn, setLightsOn] = useState(false)
  const [lightsDark, setLightsDark] = useState(false)
  const [introComplete, setIntroComplete] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [foundStars, setFoundStars] = useState<HiddenStarId[]>(() =>
    readStoredList(starsStorageKey).filter((id): id is HiddenStarId =>
      validStarIds.includes(id),
    ),
  )
  const prefersReducedMotion = useReducedMotion()
  const focusWelcomeOnReturn = useRef(false)
  const [liked, setLiked] = useState(false)
  const [loveBurst, setLoveBurst] = useState<number | null>(null)
  const loveTimer = useRef<number | undefined>(undefined)

  const focusWelcomeHeading = useCallback((heading: HTMLHeadingElement | null) => {
    if (heading && focusWelcomeOnReturn.current) {
      focusWelcomeOnReturn.current = false
      heading.focus()
    }
  }, [])

  const returnToWelcome = () => {
    focusWelcomeOnReturn.current = true
    sfx.whooshBack()
    setShowGiftSelection(false)
    setShowQuiz(false)
  }

  const [starWish, setStarWish] = useState<{ order: number; key: number } | null>(null)
  const closeStarWish = useCallback(() => setStarWish(null), [])

  const findStar = (id: HiddenStarId) => {
    if (foundStars.includes(id)) return
    const next = [...foundStars, id]
    setFoundStars(next)
    writeStoredList(starsStorageKey, next)
    if (id !== giftPageStarId) {
      const order = hiddenStarIds.filter((starId) => next.includes(starId)).length
      setStarWish({ order, key: Date.now() })
    }
    playStarPickup(soundOn)
  }

  const toggleLights = () => {
    setLightsDark(lightsOn)
    setLightsOn(!lightsOn)
    if (lightsOn) sfx.lightsOff()
    else sfx.lightsOn()
  }

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setSfxEnabled(next)
    playChime(next)
  }

  const sendLove = () => {
    setLiked(true)
    setLoveBurst(Date.now())
    sfx.love()
    window.clearTimeout(loveTimer.current)
    loveTimer.current = window.setTimeout(() => setLoveBurst(null), loveBurstDurationMs)
  }

  useEffect(() => () => window.clearTimeout(loveTimer.current), [])
  useEffect(() => setSfxEnabled(soundOn), [soundOn])

  return (
    <main
      className={`experience${lightsOn ? ' experience--lit' : ''}${lightsDark ? ' experience--dark' : ''}${introComplete ? '' : ' experience--intro'}`}
    >
      <div
        className="experience__christmas-backdrop"
        aria-hidden="true"
        onAnimationEnd={() => setIntroComplete(true)}
      />
      <div className="experience__glow experience__glow--left" aria-hidden="true" />
      <div className="experience__glow experience__glow--right" aria-hidden="true" />
      <div className="starfield" aria-hidden="true">
        {stars.map((star) => (
          <span key={star} />
        ))}
      </div>
      <WinterMagic />
      <MagicCursor />
      <FestiveLights on={lightsOn} dark={lightsDark} />
      <SoundToggle enabled={soundOn} onToggle={toggleSound} />
      {loveBurst !== null ? <LoveBurst key={loveBurst} /> : null}

      <header className="masthead">
        <div className="brand">
          <button
            className={`brand__like${liked ? ' brand__like--on' : ''}`}
            type="button"
            aria-label="Me gusta"
            aria-pressed={liked}
            onClick={sendLove}
          >
            <Heart size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <span>NUESTRO PEQUEÑO UNIVERSO</span>
        </div>
        <div className="masthead__details">
          <span className="season">REYES <span aria-hidden="true">·</span> 2027</span>
          <div className="masthead__names">
            <button className="masthead__name" type="button" data-firework-show>Carlos</button>
            <span aria-hidden="true">&amp;</span>
            <button className="masthead__name" type="button" data-firework-show>Lydia</button>
          </div>
        </div>
      </header>
      <ChristmasMusic muted={!soundOn} />

      <AnimatePresence mode="wait" initial={false}>
        {showGiftSelection ? (
          <motion.div
            key="gifts"
            className="gift-screen"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          >
            <GiftSelection
              onBack={returnToWelcome}
              foundStars={foundStars}
              starsGlow={lightsDark}
              onFindStar={findStar}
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
              onExit={returnToWelcome}
              onRedeem={() => {
                sfx.whoosh()
                setShowGiftSelection(true)
              }}
              extraPrizeUnlocked={hiddenStarIds.every((id) => foundStars.includes(id))}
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
                <h1 id="welcome-title" ref={focusWelcomeHeading} tabIndex={-1}>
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

            <div className="welcome__christmas-tree" aria-hidden="true">
              <img src={christmasTree} alt="" width="230" height="310" />
            </div>

            <section
              className="welcome__moments"
              id="welcome-moments"
              aria-labelledby="welcome-moments-title"
            >
              <HiddenStar
                id="moments"
                found={foundStars.includes('moments')}
                glowing={lightsDark}
                onFind={findStar}
              />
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

            <OurStory />

            <PhotoGallery photos={memories} />

            <section className="welcome__magic-section" aria-labelledby="memory-tree-title">
              <HiddenStar
                id="tree"
                found={foundStars.includes('tree')}
                glowing={lightsDark}
                onFind={findStar}
              />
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
                <h2 id="welcome-wish-title">Qué bonito todo lo que nos queda por vivir</h2>
                <p>
                  Este año ha estado repleto de aventuras que hemos vivido juntos. Ojalá el próximo
                  nos traiga muchas más y sea aún mejor.
                </p>
              </div>
            </section>

            <section className="welcome__magic-section" aria-labelledby="fireplace-title">
              <HiddenStar
                id="fireplace"
                found={foundStars.includes('fireplace')}
                glowing={lightsDark}
                onFind={findStar}
              />
              <p className="welcome-section__eyebrow">LA CHIMENEA DE LOS DESEOS</p>
              <h2 id="fireplace-title" className="welcome__magic-title">
                Pide un deseo y deja que vuele
              </h2>
              <WishFireplace soundOn={soundOn} />
            </section>

            <HiddenStarsProgress
              found={hiddenStarIds.filter((id) => foundStars.includes(id)).length}
              total={hiddenStarIds.length}
            />
            {starWish ? (
              <StarWishPopup key={starWish.key} order={starWish.order} onClose={closeStarWish} />
            ) : null}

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
                onClick={() => {
                  sfx.whoosh()
                  setShowQuiz(true)
                }}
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
      <PhotoLightbox />
    </main>
  )
}

export default App
