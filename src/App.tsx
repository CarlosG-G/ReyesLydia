import { useState } from 'react'
import { ArrowRight, Heart, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './App.css'

const stars = Array.from({ length: 18 }, (_, index) => index)

function App() {
  const [isRevealed, setIsRevealed] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  return (
    <main className="experience relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div className="experience__glow experience__glow--left" aria-hidden="true" />
      <div className="experience__glow experience__glow--right" aria-hidden="true" />
      <div className="starfield" aria-hidden="true">
        {stars.map((star) => (
          <span key={star} />
        ))}
      </div>

      <header className="masthead">
        <div className="brand">
          <Heart size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>NUESTRO PEQUEÑO UNIVERSO</span>
        </div>
        <span className="season">REYES <span aria-hidden="true">·</span> 2027</span>
      </header>

      <section className="welcome" aria-labelledby="welcome-title">
        <motion.div
          className="welcome__content"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8, ease: 'easeOut' }}
        >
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

          <AnimatePresence mode="wait">
            {isRevealed && (
              <motion.p
                key="reveal"
                className="reveal-note"
                role="status"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
              >
                Antes de abrir tus regalos, quiero invitarte a revivir lo más bonito
                de nuestro año.
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            className="welcome__button"
            type="button"
            aria-pressed={isRevealed}
            onClick={() => setIsRevealed((revealed) => !revealed)}
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          >
            <span>{isRevealed ? 'Volver al principio' : 'Descubre tu regalo'}</span>
            <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </motion.button>

          <p className="welcome__caption">
            <span aria-hidden="true">✦</span> UNA EXPERIENCIA HECHA SOLO PARA TI <span aria-hidden="true">✦</span>
          </p>
        </motion.div>
      </section>

      <footer className="footnote">
        <span>HECHO CON AMOR</span>
        <span className="footnote__heart" aria-hidden="true">♥</span>
        <span>PARA COMPARTIR JUNTOS</span>
      </footer>
    </main>
  )
}

export default App
