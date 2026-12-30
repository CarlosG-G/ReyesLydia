import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Crown, Sparkles } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { preloadAssets } from '../lib/preloadAssets'
import { sfx } from '../lib/sfx'
import './IntroLoader.css'

export const contractCookieName = 'reyeslydia_contrato'
export const trailerDurationMs = 8000
const reducedTrailerDurationMs = 1500
const maxLoadWaitMs = 20000
const leaveDurationMs = 900
const year = new Date().getFullYear()
const dust = Array.from({ length: 26 }, (_, index) => index)

type Stage = 'trailer' | 'waiting' | 'contract' | 'enter'

function hasAcceptedContract() {
  return document.cookie.split(';').some((cookie) => cookie.trim() === `${contractCookieName}=aceptado`)
}

function acceptContract() {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${contractCookieName}=aceptado; max-age=31536000; path=/; SameSite=Lax${secure}`
}

// The closing click is a user gesture, so browsers allow the music to start here.
function startMusic() {
  const audio = document.querySelector<HTMLAudioElement>('.christmas-music audio')
  if (!audio?.paused) return
  try {
    void audio.play()?.catch(() => undefined)
  } catch {
    // The music player shows its own retry button if playback is blocked.
  }
}

function GoldLetters({ text, start, step }: { text: string; start: number; step: number }) {
  let index = 0
  return (
    <>
      {text.split(' ').map((word, wordIndex) => (
        <span className="intro__word" key={`${word}-${wordIndex}`}>
          {Array.from(word).map((letter) => {
            const delay = start + index++ * step
            return (
              <span
                className="intro__letter"
                key={`${letter}-${delay}`}
                style={{ '--delay': `${delay}ms` } as CSSProperties}
              >
                {letter}
              </span>
            )
          })}
        </span>
      ))}
    </>
  )
}

export default function IntroLoader() {
  const prefersReducedMotion = useReducedMotion()
  const [returning] = useState(hasAcceptedContract)
  const [trailerDone, setTrailerDone] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [closed, setClosed] = useState(false)
  const actionRef = useRef<HTMLButtonElement>(null)
  const leaveTimer = useRef<number | undefined>(undefined)

  const stage: Stage = !trailerDone
    ? 'trailer'
    : !loaded
      ? 'waiting'
      : returning
        ? 'enter'
        : 'contract'

  useEffect(() => {
    let cancelled = false
    const fallback = window.setTimeout(() => setLoaded(true), maxLoadWaitMs)
    void preloadAssets((value) => {
      if (!cancelled) setProgress(value)
    }).then(() => {
      if (!cancelled) setLoaded(true)
    })
    return () => {
      cancelled = true
      window.clearTimeout(fallback)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(
      () => setTrailerDone(true),
      prefersReducedMotion ? reducedTrailerDurationMs : trailerDurationMs,
    )
    return () => window.clearTimeout(timer)
  }, [prefersReducedMotion])

  // index.html paints a static cover so the page never flashes before React mounts.
  useLayoutEffect(() => {
    document.getElementById('boot-cover')?.remove()
  }, [])

  useEffect(() => {
    if (closed) return
    const root = document.getElementById('root')
    root?.setAttribute('inert', '')
    document.documentElement.classList.add('intro-open')
    return () => {
      root?.removeAttribute('inert')
      document.documentElement.classList.remove('intro-open')
    }
  }, [closed])

  useEffect(() => {
    if (stage === 'contract' || stage === 'enter') actionRef.current?.focus()
  }, [stage])

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  if (closed) return null

  const skip = () => {
    sfx.whoosh()
    setSkipped(true)
    setTrailerDone(true)
  }

  const enter = () => {
    if (!returning) acceptContract()
    startMusic()
    sfx.introEnter()
    setLeaving(true)
    leaveTimer.current = window.setTimeout(
      () => setClosed(true),
      prefersReducedMotion ? 0 : leaveDurationMs,
    )
  }

  return createPortal(
    <div
      className={`intro${skipped || prefersReducedMotion ? ' intro--instant' : ''}${leaving ? ' intro--leaving' : ''}`}
      data-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
    >
      <div className="intro__bars" aria-hidden="true" />
      <div className="intro__dust" aria-hidden="true">
        {dust.map((particle) => (
          <span
            key={particle}
            style={
              {
                left: `${(particle * 37) % 100}%`,
                top: `${(particle * 53) % 100}%`,
                '--twinkle': `${(particle * 0.37) % 4}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <h1 id="intro-title" className="intro__sr">
        Este año, los Reyes han traído algo especial
      </h1>
      <div className="intro__trailer" aria-hidden="true">
        <p className="intro__line intro__line--one">
          <GoldLetters text="Este año" start={500} step={110} />
        </p>
        <p className="intro__line intro__line--two">
          <span className="intro__small">
            <GoldLetters text="Los Reyes han traído" start={3700} step={45} />
          </span>
          <span className="intro__big">
            <GoldLetters text="algo especial" start={4700} step={85} />
          </span>
        </p>
      </div>

      <div className="intro__progress" aria-hidden="true">
        <span style={{ width: `${Math.round((loaded ? 1 : progress) * 100)}%` }} />
      </div>

      {stage === 'trailer' && (
        <button className="intro__skip" type="button" onClick={skip}>
          Saltar intro
        </button>
      )}

      {stage === 'waiting' && (
        <p className="intro__status" role="status">
          Preparando la magia…
        </p>
      )}

      {stage === 'contract' && (
        <section className="intro__contract" aria-labelledby="contract-title">
          <Crown className="intro__crown" size={30} aria-hidden="true" />
          <h2 id="contract-title">Contrato de Reyes</h2>
          <ol>
            <li>Esta web la ha hecho Carlos a mano, con mucho cariño y alguna que otra madrugada.</li>
            <li>
              Usamos una cookie para recordar que has firmado este contrato; tus fotos y avances se
              guardan en caché para que la próxima vez todo cargue al momento.
            </li>
            <li>Los Reyes no aceptan devoluciones, cambios ni peticiones de iPhone.</li>
          </ol>
          <p className="intro__copyright">
            © {year} Carlos · Todos los derechos reservados. Prohibida su copia sin un beso a cambio.
          </p>
          <button ref={actionRef} className="intro__action" type="button" onClick={enter}>
            <Sparkles size={17} aria-hidden="true" />
            Acepto las cookies y entro
          </button>
          <p className="intro__signature">Firmado: Sus Majestades los Reyes Magos</p>
        </section>
      )}

      {stage === 'enter' && (
        <div className="intro__enter">
          <button ref={actionRef} className="intro__action" type="button" onClick={enter}>
            <Sparkles size={17} aria-hidden="true" />
            Entrar
          </button>
          <p className="intro__copyright">© {year} Carlos · Todos los derechos reservados</p>
        </div>
      )}
    </div>,
    document.body,
  )
}
