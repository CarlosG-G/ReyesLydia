import { memories } from '../content/memories'
import { airTrips } from '../content/trips'
import { giftImages } from '../content/gifts'
import { kingRiderImages } from '../content/kings'
import christmasTree from '../assets/christmas-tree.svg'

const quizImages = [
  '/assets/trips/sevilla-airesur.jpg',
  '/assets/trips/praga-tren.jpg',
  '/assets/trips/polonia-tren-espejo.jpg',
  '/assets/trips/polonia-tren-dormido.jpg',
]
const backgroundVideos = ['/assets/trips/lidia-canarias.mp4']

export const imageSources = [
  ...new Set([
    ...kingRiderImages,
    christmasTree,
    ...memories.map((memory) => memory.imageSrc),
    ...airTrips.flatMap((trip) => trip.photos.map((photo) => photo.src)),
    ...quizImages,
    ...giftImages,
  ]),
]

// Keeps decoded images referenced so the browser does not evict them before they are shown.
const keepAlive: Array<HTMLImageElement | HTMLVideoElement> = []

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image()
    image.decoding = 'async'
    keepAlive.push(image)
    const done = () => {
      if (typeof image.decode === 'function') {
        image.decode().then(resolve, resolve)
      } else {
        resolve()
      }
    }
    image.onload = done
    image.onerror = () => resolve()
    image.src = src
  })
}

function loadMusic() {
  const audio = document.querySelector<HTMLAudioElement>('.christmas-music audio')
  if (!audio || audio.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const finish = () => {
      audio.removeEventListener('canplaythrough', finish)
      audio.removeEventListener('error', finish)
      resolve()
    }
    audio.addEventListener('canplaythrough', finish)
    audio.addEventListener('error', finish)
    audio.preload = 'auto'
    audio.load()
  })
}

function warmVideos() {
  backgroundVideos.forEach((src) => {
    const video = document.createElement('video')
    video.preload = 'auto'
    video.muted = true
    video.src = src
    keepAlive.push(video)
  })
}

function waitForPage() {
  const pageLoad =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
  return Promise.all([pageLoad, document.fonts?.ready ?? Promise.resolve()]).then(() => undefined)
}

/** Loads every photo and the song, reporting progress from 0 to 1. */
export function preloadAssets(onProgress: (progress: number) => void) {
  const tasks = [waitForPage(), loadMusic(), ...imageSources.map(loadImage)]
  let finished = 0
  onProgress(0)
  return Promise.all(
    tasks.map((task) =>
      task.then(() => {
        finished += 1
        onProgress(finished / tasks.length)
      }),
    ),
  ).then(warmVideos)
}
