import { useEffect, useRef, type CSSProperties } from 'react'
import { createChromaKeyRenderer, type ChromaKeyRenderer } from '../lib/chromaKey'
import { sfx } from '../lib/sfx'
import { royalKings } from '../content/kings'
import './RoyalCaravan.css'

type Mode = 'ride' | 'dance'

interface Runner {
  x: number
  speed: number
  mode: Mode
  renderer: ChromaKeyRenderer | null | undefined
  frameRequest: number
  safetyTimer: number
  stopListeners: () => void
}

const restBetweenPassesMs = 12000
const firstPassDelayMs = 2500
const sparkleFromS = 9.1
const sparkleUntilS = 10.4
const settleBeforeEndS = 1.5
const danceSafetyMs = 16000

// Neighbouring camels only peek in around the riding frame, so their mask fades with the dismount.
function strayMaskAt(video: HTMLVideoElement) {
  const t = video.currentTime
  const end = Number.isFinite(video.duration) ? video.duration : Infinity
  const fromStart = 1 - (t - 0.4) / 0.6
  const towardsEnd = (t - (end - 1)) / 0.6
  return Math.min(1, Math.max(0, fromStart, towardsEnd))
}

type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: () => void) => number
  cancelVideoFrameCallback?: (handle: number) => void
}

export default function RoyalCaravan() {
  const kingRefs = useRef<Array<HTMLButtonElement | null>>([])
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([])
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([])
  const startDanceRef = useRef<(index: number) => void>(() => {})

  useEffect(() => {
    const runners: Runner[] = royalKings.map(() => ({
      x: 0,
      speed: 1,
      mode: 'ride',
      renderer: undefined,
      frameRequest: 0,
      safetyTimer: 0,
      stopListeners: () => {},
    }))
    let viewportWidth = window.innerWidth
    let kingWidth = kingRefs.current[0]?.offsetWidth || 120
    let restUntil = performance.now() + firstPassDelayMs
    let passing = false
    let last = performance.now()
    let raf = 0

    const measure = () => {
      viewportWidth = window.innerWidth
      kingWidth = kingRefs.current[0]?.offsetWidth || kingWidth
    }

    const lineUp = () => {
      measure()
      runners.forEach((runner, index) => {
        runner.x = -kingWidth * (1.15 + index * 1.05)
        runner.speed = 1
      })
    }

    const place = (index: number) => {
      const king = kingRefs.current[index]
      if (king) king.style.transform = `translate3d(${runners[index].x.toFixed(1)}px, 0, 0)`
    }

    const stopFrames = (index: number) => {
      const runner = runners[index]
      const video = videoRefs.current[index] as VideoWithFrameCallback | null
      if (runner.frameRequest) {
        if (video?.cancelVideoFrameCallback) video.cancelVideoFrameCallback(runner.frameRequest)
        else cancelAnimationFrame(runner.frameRequest)
      }
      runner.frameRequest = 0
    }

    const endDance = (index: number) => {
      const runner = runners[index]
      if (runner.mode !== 'dance') return
      const king = kingRefs.current[index]
      const video = videoRefs.current[index]
      stopFrames(index)
      runner.stopListeners()
      window.clearTimeout(runner.safetyTimer)
      runner.mode = 'ride'
      runner.speed = 0
      king?.classList.remove('is-live', 'is-dancing', 'is-sparkling')
      king?.removeAttribute('data-dancing')
      if (video) {
        video.pause()
        try {
          video.currentTime = 0
        } catch {
          // Some browsers refuse seeking before metadata; the next dance seeks again.
        }
      }
    }

    const startDance = (index: number) => {
      const runner = runners[index]
      const king = kingRefs.current[index]
      const video = videoRefs.current[index] as VideoWithFrameCallback | null
      const canvas = canvasRefs.current[index]
      if (!king) return
      const box = king.getBoundingClientRect()
      const visible = box.right >= box.width * 0.4 && box.left <= window.innerWidth - box.width * 0.4
      if (!king || !video || !canvas || !visible || runners.some((r) => r.mode === 'dance')) return

      runner.mode = 'dance'
      sfx.kingsDance()
      king.dataset.dancing = 'true'
      king.classList.add('is-dancing')

      const drawFrame = () => {
        runner.frameRequest = 0
        if (runner.mode !== 'dance') return
        if (runner.renderer === undefined) {
          runner.renderer = createChromaKeyRenderer(canvas, royalKings[index].strays)
        }
        const hold = royalKings[index].holdFrame
        const holding =
          !!hold && king.classList.contains('is-live') &&
          video.currentTime >= hold[0] && video.currentTime < hold[1]
        if (
          !holding &&
          runner.renderer &&
          video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        ) {
          runner.renderer.draw(video, strayMaskAt(video))
          king.classList.add('is-live')
        }
        scheduleFrame()
      }
      const scheduleFrame = () => {
        runner.frameRequest = video.requestVideoFrameCallback
          ? video.requestVideoFrameCallback(drawFrame)
          : requestAnimationFrame(drawFrame)
      }

      const onTime = () => {
        const t = video.currentTime
        king.classList.toggle('is-sparkling', t >= sparkleFromS && t < sparkleUntilS)
        if (Number.isFinite(video.duration) && t >= video.duration - settleBeforeEndS) {
          king.classList.remove('is-dancing')
        }
      }
      const onEnded = () => endDance(index)
      video.addEventListener('timeupdate', onTime)
      video.addEventListener('ended', onEnded)
      video.addEventListener('error', onEnded)
      runner.stopListeners = () => {
        video.removeEventListener('timeupdate', onTime)
        video.removeEventListener('ended', onEnded)
        video.removeEventListener('error', onEnded)
      }
      runner.safetyTimer = window.setTimeout(onEnded, danceSafetyMs)

      try {
        video.currentTime = 0
        const playing = video.play() as Promise<void> | undefined
        playing?.then(scheduleFrame, onEnded)
      } catch {
        onEnded()
      }
    }
    startDanceRef.current = startDance

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const cruise = Math.max(62, viewportWidth / 19)

      if (!passing && now >= restUntil) {
        lineUp()
        passing = true
      }

      if (passing) {
        runners.forEach((runner, index) => {
          if (runner.mode === 'dance') {
            const target = Math.min(
              Math.max(runner.x, kingWidth * 0.3 + 8),
              viewportWidth - kingWidth * 1.3 - 8,
            )
            runner.x += (target - runner.x) * Math.min(1, dt * 4)
          } else {
            runner.speed += (1 - runner.speed) * Math.min(1, dt * 1.2)
            runner.x += cruise * runner.speed * dt
          }
          place(index)
        })

        const allGone = runners.every((runner) => runner.mode === 'ride' && runner.x > viewportWidth + 8)
        if (allGone) {
          passing = false
          restUntil = now + restBetweenPassesMs
        }
      }
      raf = requestAnimationFrame(tick)
    }

    lineUp()
    runners.forEach((_, index) => place(index))
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measure)
      runners.forEach((runner, index) => {
        stopFrames(index)
        runner.stopListeners()
        window.clearTimeout(runner.safetyTimer)
      })
    }
  }, [])

  return (
    <div className="royal-caravan">
      {royalKings.map((king, index) => (
        <button
          className="royal-caravan__king"
          type="button"
          tabIndex={-1}
          key={king.id}
          data-king={king.id}
          aria-label={`${king.name} se baja a bailar`}
          style={{ '--king-ratio': `${king.width} / ${king.height}` } as CSSProperties}
          ref={(element) => {
            kingRefs.current[index] = element
          }}
          onClick={() => startDanceRef.current(index)}
        >
          <span className="royal-caravan__body">
            <span className="royal-caravan__bob">
              <img className="royal-caravan__rider" src={king.rider} alt="" draggable={false} />
              <canvas
                className="royal-caravan__canvas"
                width={king.width}
                height={king.height}
                ref={(element) => {
                  canvasRefs.current[index] = element
                }}
              />
              <video
                className="royal-caravan__video"
                src={king.dance}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                ref={(element) => {
                  videoRefs.current[index] = element
                }}
              />
            </span>
          </span>
          <span className="royal-caravan__sparkles" />
        </button>
      ))}
    </div>
  )
}
