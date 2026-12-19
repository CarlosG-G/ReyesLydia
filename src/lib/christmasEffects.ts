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

let audioContext: AudioContext | undefined

export function playChime(enabled: boolean, pitch = 1) {
  if (!enabled || typeof window.AudioContext === 'undefined') return

  audioContext ??= new window.AudioContext()
  const now = audioContext.currentTime
  ;[880, 1320, 1760].forEach((frequency, index) => {
    const oscillator = audioContext!.createOscillator()
    const gain = audioContext!.createGain()
    const start = now + index * 0.07
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency * pitch
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9)
    oscillator.connect(gain).connect(audioContext!.destination)
    oscillator.start(start)
    oscillator.stop(start + 1)
  })
}
