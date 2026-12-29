import { useEffect, useRef, useState } from 'react'
import './FestiveLights.css'

const swags = 4
const bulbsPerSwag = 7
const sag = 6

// Bulbs sit on the same parabola the quadratic wire draws (control point at 2 * sag).
const garlandBulbs = Array.from({ length: swags * bulbsPerSwag }, (_, index) => {
  const swag = Math.floor(index / bulbsPerSwag)
  const t = ((index % bulbsPerSwag) + 0.5) / bulbsPerSwag
  const x = ((swag + t) / swags) * 100
  const y = sag * (1 - (2 * t - 1) ** 2)
  const fromCenter = Math.abs(x - 50) / 50
  return { x, y, tilt: (t - 0.5) * 30, delay: fromCenter * 900 }
})

const wirePath = Array.from({ length: swags }, (_, swag) => {
  const start = (swag / swags) * 100
  const end = ((swag + 1) / swags) * 100
  return `M${start} 0 Q${(start + end) / 2} ${sag * 2} ${end} 0`
}).join(' ')

const bokeh = Array.from({ length: 16 }, (_, index) => index)

export default function FestiveLights({ on, dark = false }: { on: boolean; dark?: boolean }) {
  const [previousOn, setPreviousOn] = useState(on)
  const [scene, setScene] = useState<{ id: number; on: boolean } | null>(null)
  const lightsRef = useRef<HTMLDivElement>(null)

  if (previousOn !== on) {
    setPreviousOn(on)
    setScene((current) => ({ id: (current?.id ?? 0) + 1, on }))
  }

  // The ambient glow fades out while scrolling down; only the garland stays lit.
  useEffect(() => {
    if (!on) return
    const update = () => {
      const progress = Math.min(1, window.scrollY / (window.innerHeight * 0.9))
      lightsRef.current?.style.setProperty('--festive-scroll', progress.toFixed(3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [on])

  const lightsVisible = on || scene?.on === false

  return (
    <>
      {dark && !on ? <div className="festive-night" aria-hidden="true" /> : null}
      {lightsVisible ? (
        <div ref={lightsRef} className={`festive-lights${on ? '' : ' festive-lights--off'}`} aria-hidden="true">
          <div className="festive-lights__ambient">
            <div className="festive-lights__grade" />
            <div className="festive-lights__bokeh">
              {bokeh.map((dot) => (
                <span key={dot} />
              ))}
            </div>
          </div>
          <div className="festive-lights__garland">
            <svg viewBox={`0 0 100 ${sag * 2}`} preserveAspectRatio="none">
              <path d={wirePath} vectorEffect="non-scaling-stroke" />
            </svg>
            {garlandBulbs.map((bulb, index) => (
              <span
                key={index}
                className="festive-lights__bulb"
                style={{
                  left: `${bulb.x}%`,
                  top: `${(bulb.y / (sag * 2)) * 100}%`,
                  ['--bulb-tilt' as string]: `${bulb.tilt}deg`,
                  ['--bulb-delay' as string]: `${bulb.delay}ms`,
                }}
              />
            ))}
          </div>
        </div>
      ) : null}
      {scene ? (
        <div
          key={scene.id}
          className={`festive-cinema festive-cinema--${scene.on ? 'on' : 'off'}`}
          aria-hidden="true"
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setScene(null)
          }}
        >
          <span className="festive-cinema__bar festive-cinema__bar--top" />
          <span className="festive-cinema__bar festive-cinema__bar--bottom" />
          {scene.on ? (
            <>
              <span className="festive-cinema__bloom" />
              <span className="festive-cinema__streak festive-cinema__streak--red" />
              <span className="festive-cinema__streak festive-cinema__streak--green" />
              <span className="festive-cinema__streak festive-cinema__streak--gold" />
              <p className="festive-cinema__title">
                <span>✦</span> Que se enciendan las luces <span>✦</span>
              </p>
            </>
          ) : (
            <>
              <span className="festive-cinema__ember" />
              <p className="festive-cinema__title festive-cinema__title--off">
                <span>✦</span> Apagando las luces <span>✦</span>
              </p>
            </>
          )}
          <span className="festive-cinema__grain" />
        </div>
      ) : null}
    </>
  )
}
