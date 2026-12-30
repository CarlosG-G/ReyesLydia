/**
 * Synthesised sound effects (Web Audio API, no audio files). Every effect is a
 * no-op while the global sound switch is off or the browser lacks Web Audio.
 */

interface Audio {
  ctx: AudioContext
  out: AudioNode
}

interface ToneOptions {
  type?: OscillatorType
  volume?: number
  to?: number
  attack?: number
}

interface NoiseOptions {
  volume?: number
  filter?: BiquadFilterType
  freq?: number
  to?: number
  q?: number
  attack?: number
}

let ctx: AudioContext | undefined
let master: GainNode | undefined
let noiseBuffer: AudioBuffer | undefined
let enabled = true

export function setSfxEnabled(value: boolean) {
  enabled = value
}

export function getAudio(force = false): Audio | null {
  if ((!enabled && !force) || typeof window === 'undefined') return null
  if (typeof window.AudioContext === 'undefined') return null
  try {
    if (!ctx) {
      ctx = new window.AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.85
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
    return { ctx, out: master! }
  } catch {
    return null
  }
}

const semitone = (base: number, steps: number) => base * 2 ** (steps / 12)
const random = (min: number, max: number) => min + Math.random() * (max - min)

export function tone(
  audio: Audio,
  freq: number,
  start: number,
  duration: number,
  { type = 'sine', volume = 0.08, to, attack = 0.01 }: ToneOptions = {},
) {
  const { ctx: context, out } = audio
  const t = context.currentTime + start
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(freq, t)
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  oscillator.connect(gain).connect(out)
  oscillator.start(t)
  oscillator.stop(t + duration + 0.05)
}

function noise(
  audio: Audio,
  start: number,
  duration: number,
  { volume = 0.1, filter = 'bandpass', freq = 2000, to, q = 1, attack = 0.004 }: NoiseOptions = {},
) {
  const { ctx: context, out } = audio
  if (!noiseBuffer) {
    const length = context.sampleRate * 3
    noiseBuffer = context.createBuffer(1, length, context.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1
  }
  const t = context.currentTime + start
  const source = context.createBufferSource()
  const biquad = context.createBiquadFilter()
  const gain = context.createGain()
  source.buffer = noiseBuffer
  biquad.type = filter
  biquad.Q.value = q
  biquad.frequency.setValueAtTime(freq, t)
  if (to) biquad.frequency.exponentialRampToValueAtTime(to, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  source.connect(biquad).connect(gain).connect(out)
  source.start(t, random(0, Math.max(0, 2.9 - duration)), duration + 0.05)
}

function bell(audio: Audio, freq: number, start: number, volume = 0.05, duration = 1.2) {
  tone(audio, freq, start, duration, { volume, attack: 0.003 })
  tone(audio, freq * 2.76, start, duration * 0.5, { volume: volume * 0.4, attack: 0.002 })
  tone(audio, freq * 5.4, start, duration * 0.25, { volume: volume * 0.2, attack: 0.002 })
}

function sparkle(audio: Audio, start: number, count = 6, volume = 0.025) {
  const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16]
  for (let index = 0; index < count; index += 1) {
    const step = pentatonic[Math.floor(Math.random() * pentatonic.length)]
    tone(audio, semitone(1568, step), start + index * random(0.05, 0.09), 0.5, {
      volume,
      attack: 0.003,
    })
  }
}

function sleighBells(audio: Audio, start: number, duration: number, volume = 0.022) {
  for (let t = 0; t < duration; t += 0.125) {
    const accent = Math.round(t / 0.125) % 4 === 0 ? 1.6 : 1
    noise(audio, start + t, 0.09, { filter: 'highpass', freq: 6500, volume: volume * accent })
    for (let index = 0; index < 3; index += 1) {
      tone(audio, random(3800, 6200), start + t + index * 0.008, 0.14, {
        volume: volume * 0.5 * accent,
        attack: 0.002,
      })
    }
  }
}

function fanfare(audio: Audio, start: number, notes: readonly number[], base = 523.25, gap = 0.11) {
  notes.forEach((step, index) => {
    const last = index === notes.length - 1
    tone(audio, semitone(base, step), start + index * gap, last ? 1.1 : 0.22, {
      type: 'triangle',
      volume: last ? 0.08 : 0.065,
    })
    tone(audio, semitone(base, step) * 2, start + index * gap, last ? 0.8 : 0.16, {
      volume: 0.015,
    })
  })
}

function whooshAt(audio: Audio, start: number, from = 400, to = 1800, duration = 0.35, volume = 0.07) {
  noise(audio, start, duration, { freq: from, to, q: 0.9, volume, attack: duration * 0.4 })
}

function click(audio: Audio, start = 0, volume = 0.16) {
  noise(audio, start, 0.025, { filter: 'highpass', freq: 3200, volume })
  tone(audio, 1900, start, 0.04, { type: 'square', volume: volume * 0.15, attack: 0.001 })
}

let lastPop = 0
let lastScratch = 0

export const sfx = {
  lightsOn() {
    const audio = getAudio()
    if (!audio) return
    click(audio)
    tone(audio, 55, 0.03, 0.7, { type: 'triangle', to: 110, volume: 0.06, attack: 0.15 })
    noise(audio, 0.03, 0.5, { filter: 'lowpass', freq: 300, to: 1200, volume: 0.03, attack: 0.2 })
    ;[0, 4, 7, 12, 16, 19, 24].forEach((step, index) => {
      bell(audio, semitone(784, step), 0.18 + index * 0.07, 0.035, 0.9)
    })
  },

  lightsOff() {
    const audio = getAudio()
    if (!audio) return
    click(audio)
    tone(audio, 520, 0.02, 0.8, { to: 55, volume: 0.07 })
    noise(audio, 0.02, 0.7, { filter: 'lowpass', freq: 1200, to: 120, volume: 0.05 })
    ;[19, 16, 12, 7, 4, 0].forEach((step, index) => {
      bell(audio, semitone(784, step), 0.12 + index * 0.08, 0.025, 0.7)
    })
  },

  love() {
    const audio = getAudio()
    if (!audio) return
    ;[0, 0.28, 0.9, 1.18].forEach((start, index) => {
      tone(audio, 70, start, 0.2, { to: 42, volume: index % 2 === 0 ? 0.32 : 0.24, attack: 0.008 })
      noise(audio, start, 0.08, { filter: 'lowpass', freq: 180, volume: 0.08 })
    })
    ;[0, 4, 7, 11, 14].forEach((step, index) => {
      tone(audio, semitone(523.25, step), 0.45 + index * 0.06, 1.8, { volume: 0.028, attack: 0.05 })
    })
    sparkle(audio, 0.5, 8, 0.02)
  },

  sparklePop() {
    const now = performance.now()
    if (now - lastPop < 90) return
    lastPop = now
    const audio = getAudio()
    if (!audio) return
    noise(audio, 0, 0.05, { freq: 2200, q: 2, volume: 0.03 })
    tone(audio, random(1300, 1700), 0, 0.12, { to: random(2600, 3200), volume: 0.014 })
  },

  fireworkShow(bursts = 5) {
    const audio = getAudio()
    if (!audio) return
    for (let index = 0; index < bursts; index += 1) {
      const launch = index * 0.085
      const boom = launch + 0.42
      tone(audio, random(500, 700), launch, 0.42, { to: random(1600, 2100), volume: 0.018 })
      noise(audio, boom, 0.9, { filter: 'lowpass', freq: 500, to: 70, volume: 0.16 })
      tone(audio, 90, boom, 0.45, { to: 38, volume: 0.12, attack: 0.004 })
      for (let crackle = 0; crackle < 6; crackle += 1) {
        noise(audio, boom + random(0.15, 1.1), 0.025, {
          filter: 'highpass',
          freq: 4500,
          volume: 0.035,
        })
      }
    }
  },

  ornament(index: number) {
    const audio = getAudio()
    if (!audio) return
    const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]
    const freq = semitone(1046.5, pentatonic[index % pentatonic.length])
    bell(audio, freq, 0, 0.06, 1.4)
    tone(audio, freq * 1.5, 0.08, 0.9, { volume: 0.015 })
  },

  fireWish(durationMs = 2400) {
    const audio = getAudio()
    if (!audio) return
    const seconds = durationMs / 1000
    whooshAt(audio, 0, 250, 2600, 0.6, 0.12)
    noise(audio, 0, seconds, { filter: 'lowpass', freq: 500, volume: 0.05, attack: 0.25 })
    for (let index = 0; index < seconds * 14; index += 1) {
      noise(audio, random(0.05, seconds), random(0.01, 0.03), {
        filter: 'highpass',
        freq: random(2500, 6000),
        volume: random(0.03, 0.08),
      })
    }
    sparkle(audio, seconds * 0.55, 6, 0.018)
  },

  wishGranted() {
    const audio = getAudio()
    if (!audio) return
    ;[0, 4, 7, 12].forEach((step, index) => bell(audio, semitone(659.25, step), index * 0.1, 0.04, 1.6))
    sparkle(audio, 0.35, 6, 0.018)
  },

  starWish() {
    const audio = getAudio()
    if (!audio) return
    tone(audio, 392, 0, 2.2, { volume: 0.025, attack: 0.5 })
    tone(audio, 587.33, 0.1, 2.1, { volume: 0.02, attack: 0.5 })
    sparkle(audio, 0.1, 10, 0.018)
  },

  starAway() {
    const audio = getAudio()
    if (!audio) return
    whooshAt(audio, 0, 500, 4000, 0.9, 0.06)
    ;[24, 19, 16, 12, 7].forEach((step, index) => bell(audio, semitone(784, step), 0.3 + index * 0.12, 0.022, 1))
  },

  scratch() {
    const now = performance.now()
    if (now - lastScratch < 45) return
    lastScratch = now
    const audio = getAudio()
    if (!audio) return
    noise(audio, 0, random(0.045, 0.08), {
      freq: random(2200, 5000),
      q: 0.8,
      volume: random(0.04, 0.07),
    })
  },

  giftReveal() {
    const audio = getAudio()
    if (!audio) return
    noise(audio, 0, 0.28, { freq: 1200, to: 5000, q: 0.7, volume: 0.13 })
    fanfare(audio, 0.22, [0, 4, 7, 12])
    sparkle(audio, 0.6, 8, 0.02)
  },

  lockedRattle() {
    const audio = getAudio()
    if (!audio) return
    for (let index = 0; index < 5; index += 1) {
      const start = index * 0.06
      const freq = random(1800, 2900)
      tone(audio, freq, start, 0.12, { type: 'triangle', volume: 0.035, attack: 0.002 })
      tone(audio, freq * 2.7, start, 0.06, { volume: 0.012, attack: 0.002 })
    }
    tone(audio, 220, 0.32, 0.16, { type: 'square', volume: 0.025 })
    tone(audio, 165, 0.48, 0.3, { type: 'square', volume: 0.025 })
  },

  chainBreak() {
    const audio = getAudio()
    if (!audio) return
    click(audio, 0, 0.22)
    tone(audio, 1250, 0.03, 0.2, { type: 'triangle', volume: 0.05 })
    for (let index = 0; index < 9; index += 1) {
      const start = 0.12 + index * random(0.05, 0.08)
      const freq = random(1400, 3200) * (1 - index * 0.04)
      tone(audio, freq, start, 0.1, { type: 'triangle', volume: 0.03, attack: 0.002 })
    }
    noise(audio, 0.78, 0.25, { filter: 'lowpass', freq: 350, volume: 0.12 })
  },

  unlockAll() {
    const audio = getAudio()
    if (!audio) return
    sfx.chainBreak()
    fanfare(audio, 0.6, [0, 4, 7, 12, 16, 19, 24], 392, 0.09)
    sparkle(audio, 1.1, 12, 0.022)
  },

  quizCorrect() {
    const audio = getAudio()
    if (!audio) return
    tone(audio, 987.77, 0, 0.12, { type: 'triangle', volume: 0.07 })
    tone(audio, 1318.51, 0.1, 0.55, { type: 'triangle', volume: 0.07 })
    sparkle(audio, 0.18, 5, 0.02)
  },

  quizWrong() {
    const audio = getAudio()
    if (!audio) return
    tone(audio, 196, 0, 0.18, { type: 'sawtooth', volume: 0.04 })
    tone(audio, 147, 0.2, 0.45, { type: 'sawtooth', volume: 0.04, to: 110 })
    sfx.glassCrack(3)
  },

  glassCrack(strength = 1) {
    const audio = getAudio()
    if (!audio) return
    const level = Math.min(1, 0.45 + strength * 0.06)
    tone(audio, 130, 0, 0.12, { to: 55, volume: 0.15 * level, attack: 0.002 })
    noise(audio, 0, 0.14, { filter: 'highpass', freq: 2800, volume: 0.14 * level, attack: 0.002 })
    noise(audio, 0.01, 0.08, { freq: 900, q: 3, volume: 0.05 * level })
    for (let index = 0; index < 3 + Math.min(strength, 6); index += 1) {
      tone(audio, random(3000, 7000), 0.03 + random(0, 0.25), random(0.08, 0.2), {
        volume: 0.018 * level,
        attack: 0.001,
      })
    }
  },

  quizRecover() {
    const audio = getAudio()
    if (!audio) return
    tone(audio, 300, 0, 0.5, { to: 1500, volume: 0.04, attack: 0.05 })
    whooshAt(audio, 0, 2000, 400, 0.45, 0.05)
    sparkle(audio, 0.3, 6, 0.02)
  },

  quizPrize() {
    const audio = getAudio()
    if (!audio) return
    fanfare(audio, 0, [-5, 0, 4, 7, 4, 7, 12], 523.25, 0.12)
    ;[0, 4, 7, 12].forEach((step) => {
      tone(audio, semitone(261.63, step), 0.84, 1.6, { type: 'triangle', volume: 0.03, attack: 0.04 })
    })
    sleighBells(audio, 0.84, 1.2, 0.016)
    sparkle(audio, 1, 10, 0.02)
  },

  whoosh() {
    const audio = getAudio()
    if (!audio) return
    whooshAt(audio, 0)
  },

  whooshBack() {
    const audio = getAudio()
    if (!audio) return
    whooshAt(audio, 0, 1800, 400, 0.3, 0.06)
  },

  shutter() {
    const audio = getAudio()
    if (!audio) return
    click(audio, 0, 0.2)
    noise(audio, 0.015, 0.05, { freq: 1500, q: 1.5, volume: 0.08 })
    click(audio, 0.075, 0.14)
    whooshAt(audio, 0.05, 600, 2200, 0.25, 0.035)
  },

  pageSwipe(direction = 1) {
    const audio = getAudio()
    if (!audio) return
    whooshAt(audio, 0, direction > 0 ? 700 : 2400, direction > 0 ? 2400 : 700, 0.2, 0.06)
    noise(audio, 0.12, 0.03, { filter: 'highpass', freq: 3500, volume: 0.04 })
  },

  kingsDance() {
    const audio = getAudio()
    if (!audio) return
    sleighBells(audio, 0, 3)
    fanfare(audio, 0.05, [0, 0, 7, 12], 392, 0.16)
    tone(audio, 98, 0.05, 0.25, { type: 'triangle', volume: 0.08 })
    tone(audio, 98, 0.69, 0.5, { type: 'triangle', volume: 0.08 })
    sparkle(audio, 0.8, 8, 0.016)
  },

  introEnter() {
    const audio = getAudio()
    if (!audio) return
    sleighBells(audio, 0, 1.1, 0.018)
    ;[0, 7, 12, 16, 19].forEach((step, index) => bell(audio, semitone(523.25, step), index * 0.09, 0.035, 1.4))
    whooshAt(audio, 0.2, 300, 2000, 0.9, 0.05)
  },
}
