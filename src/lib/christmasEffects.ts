import { getAudio, tone } from './sfx'

export function readStoredList(key: string): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function writeStoredList(key: string, value: readonly string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private browsing can block storage; the experience still works in memory.
  }
}

export function playChime(enabled: boolean, pitch = 1) {
  const audio = enabled ? getAudio(true) : null
  if (!audio) return
  ;[880, 1320, 1760].forEach((frequency, index) => {
    tone(audio, frequency * pitch, index * 0.07, 0.9, { volume: 0.08, attack: 0.02 })
  })
}

export function playStarPickup(enabled: boolean) {
  const audio = enabled ? getAudio(true) : null
  if (!audio) return
  tone(audio, 740, 0, 0.1, { type: 'triangle', volume: 0.075 })
  tone(audio, 1110, 0.075, 0.16, { type: 'triangle', volume: 0.075 })
}
