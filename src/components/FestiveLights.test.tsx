import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FestiveLights from './FestiveLights'

describe('FestiveLights', () => {
  it('plays the film transition when the lights change and keeps the garland while on', () => {
    const { container, rerender } = render(<FestiveLights on={false} />)
    expect(container.querySelector('.festive-cinema')).toBeNull()

    rerender(<FestiveLights on />)
    const scene = container.querySelector('.festive-cinema--on')
    expect(scene).not.toBeNull()
    expect(container.querySelectorAll('.festive-lights__bulb')).toHaveLength(28)

    rerender(<FestiveLights on={false} dark />)
    const offScene = container.querySelector('.festive-cinema--off')
    expect(offScene).toHaveTextContent('Apagando las luces')
    expect(container.querySelector('.festive-lights--off')).not.toBeNull()
    expect(container.querySelector('.festive-night')).not.toBeNull()

    // jsdom lacks AnimationEvent, so React listens for the prefixed event name.
    fireEvent(offScene!, new Event('webkitAnimationEnd', { bubbles: true }))
    expect(container.querySelector('.festive-lights')).toBeNull()
    expect(container.querySelector('.festive-night')).not.toBeNull()
  })

  it('fades the ambient glow with scroll so only the garland stays lit', () => {
    const { container } = render(<FestiveLights on />)
    const lights = container.querySelector<HTMLElement>('.festive-lights')!
    expect(lights.style.getPropertyValue('--festive-scroll')).toBe('0.000')

    Object.defineProperty(window, 'scrollY', { configurable: true, value: window.innerHeight * 2 })
    window.dispatchEvent(new Event('scroll'))
    expect(lights.style.getPropertyValue('--festive-scroll')).toBe('1.000')
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  })
})
