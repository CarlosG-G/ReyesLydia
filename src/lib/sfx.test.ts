import { afterEach, describe, expect, it, vi } from 'vitest'
import { setSfxEnabled, sfx } from './sfx'

const param = () => ({
  value: 0,
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
})

class FakeAudioContext {
  static instances = 0
  static oscillators = 0
  currentTime = 0
  sampleRate = 8000
  state = 'running'
  destination = {}
  constructor() {
    FakeAudioContext.instances += 1
  }
  createGain() {
    return { gain: param(), connect: (node: unknown) => node }
  }
  createOscillator() {
    FakeAudioContext.oscillators += 1
    return { type: 'sine', frequency: param(), connect: (node: unknown) => node, start: vi.fn(), stop: vi.fn() }
  }
  createBiquadFilter() {
    return { type: 'lowpass', Q: param(), frequency: param(), connect: (node: unknown) => node }
  }
  createBufferSource() {
    return { buffer: null, connect: (node: unknown) => node, start: vi.fn() }
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return { getChannelData: () => data }
  }
  resume() {
    return Promise.resolve()
  }
}

describe('sfx', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    setSfxEnabled(true)
  })

  it('stays silent without Web Audio', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(() => sfx.quizWrong()).not.toThrow()
  })

  it('only plays while the global sound switch is on', () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)

    setSfxEnabled(false)
    sfx.giftReveal()
    expect(FakeAudioContext.instances).toBe(0)

    setSfxEnabled(true)
    sfx.giftReveal()
    expect(FakeAudioContext.instances).toBe(1)
    expect(FakeAudioContext.oscillators).toBeGreaterThan(0)
  })
})
