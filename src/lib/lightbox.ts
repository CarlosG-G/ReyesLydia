import { sfx } from './sfx'

export interface LightboxPhoto {
  src: string
  alt: string
  title?: string
  story?: string
}

interface LightboxState {
  photos: readonly LightboxPhoto[]
  index: number
  openId: number
}

let state: LightboxState | null = null
let openCount = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())
export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const getSnapshot = () => state

export function openLightbox(photos: readonly LightboxPhoto[], index = 0) {
  if (photos.length === 0) return
  openCount += 1
  state = { photos, index, openId: openCount }
  sfx.shutter()
  emit()
}

export function closeLightbox() {
  if (!state) return
  state = null
  sfx.whooshBack()
  emit()
}

export function step(delta: number) {
  if (!state) return
  const total = state.photos.length
  state = { ...state, index: (state.index + delta + total) % total }
  sfx.pageSwipe(delta)
  emit()
}
