import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App quiz flow', () => {
  it('shows the welcome story before the quiz call to action at the bottom', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Pequeños momentos, mucha magia' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Qué bonito todo lo que nos queda por vivir' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Empezar el quiz' }).closest('section'),
    ).toHaveAttribute('id', 'welcome-finale')
  })

  it('reveals the hidden stars only after turning the lights off', async () => {
    const user = userEvent.setup()
    render(<App />)

    const stars = screen.getAllByRole('button', { name: 'Estrella escondida' })
    expect(stars).toHaveLength(3)
    stars.forEach((star) => expect(star).not.toHaveClass('hidden-star--lit'))

    const toggle = screen.getByRole('button', { name: 'Encender las luces' })
    await user.click(toggle)
    stars.forEach((star) => expect(star).not.toHaveClass('hidden-star--lit'))

    await user.click(toggle)
    stars.forEach((star) => expect(star).toHaveClass('hidden-star--lit'))

    await user.click(toggle)
    stars.forEach((star) => expect(star).not.toHaveClass('hidden-star--lit'))
  })

  it('launches a screen-wide show for either name without stacking shows', async () => {
    const user = userEvent.setup()
    render(<App />)

    const carlos = screen.getByRole('button', { name: 'Carlos' })
    const lydia = screen.getByRole('button', { name: 'Lydia' })
    expect(carlos.closest('header')).toContainElement(lydia)
    expect(document.querySelector('.magic-cursor__show')).not.toBeInTheDocument()

    await user.hover(carlos)
    const show = document.querySelector('.magic-cursor__show')
    expect(show?.querySelectorAll('.magic-cursor__burst').length).toBeGreaterThan(1)
    lydia.focus()
    await user.keyboard('{Enter}')
    expect(show).not.toBeInTheDocument()
    expect(document.querySelectorAll('.magic-cursor__show')).toHaveLength(1)
  })

  it('likes the header heart and shows a temporary love message', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const like = screen.getByRole('button', { name: 'Me gusta' })
      expect(like).toHaveAttribute('aria-pressed', 'false')

      fireEvent.click(like)
      expect(like).toHaveAttribute('aria-pressed', 'true')
      expect(document.querySelector('[data-love-burst]')).toHaveTextContent('Te quiero')

      act(() => vi.advanceTimersByTime(6500))
      expect(document.querySelector('[data-love-burst]')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets only the clicked king get off his camel to dance, then rejoin the caravan', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    try {
      render(<App />)
      const gaspar = document.querySelector<HTMLElement>('[data-king="gaspar"]')!
      const melchor = document.querySelector<HTMLElement>('[data-king="melchor"]')!

      fireEvent.click(gaspar)
      expect(gaspar).toHaveAttribute('data-dancing')
      expect(play).toHaveBeenCalledTimes(1)

      fireEvent.click(melchor)
      expect(document.querySelectorAll('[data-dancing]')).toHaveLength(1)

      fireEvent(gaspar.querySelector('video')!, new Event('ended'))
      expect(gaspar).not.toHaveAttribute('data-dancing')
    } finally {
      play.mockRestore()
      pause.mockRestore()
    }
  })

  it('keeps the other kings riding while Melchor dances', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(120)
    try {
      render(<App />)
      const kings = [...document.querySelectorAll<HTMLButtonElement>('.royal-caravan__king')]
      const [melchor] = kings
      const positions = () => kings.map((king) => Number.parseFloat(king.style.transform.slice(12)))

      act(() => vi.advanceTimersByTime(5500))
      fireEvent.click(melchor)
      expect(melchor).toHaveAttribute('data-dancing')

      const [, second, third] = positions()
      act(() => vi.advanceTimersByTime(1000))
      const [, laterSecond, laterThird] = positions()
      expect(laterSecond).toBeGreaterThan(second)
      expect(laterThird).toBeGreaterThan(third)
    } finally {
      width.mockRestore()
      pause.mockRestore()
      play.mockRestore()
      vi.useRealTimers()
    }
  })

  it('uses only local sparks for clickable controls and ignores static text', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.hover(screen.getByText('NUESTRO PEQUEÑO UNIVERSO'))
    expect(document.querySelector('.magic-cursor__burst')).not.toBeInTheDocument()

    const sound = screen.getByRole('button', { name: 'Sonido activado' })
    await user.hover(sound)
    expect(document.querySelectorAll('.magic-cursor__burst')).toHaveLength(1)
    fireEvent(sound, new PointerEvent('click', { bubbles: true, pointerType: 'touch' }))
    expect(document.querySelectorAll('.magic-cursor__burst')).toHaveLength(2)
    expect(document.querySelector('.magic-cursor__show')).not.toBeInTheDocument()
    expect(sound).toHaveAttribute('aria-pressed', 'false')
  })

  it('enables audio by default and keeps the music player mounted during the quiz', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('button', { name: 'Sonido activado' })).toHaveAttribute('aria-pressed', 'true')
    const player = screen.getByLabelText('Palillos y Panderos, música navideña')
    expect(player).toBeInstanceOf(HTMLAudioElement)
    expect(player).toHaveAttribute('autoplay')
    expect(player).toHaveAttribute('preload', 'auto')
    expect(screen.getByRole('button', { name: 'Reproducir villancico' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))
    await screen.findByRole('heading', { name: '¿Cuántos viajes hemos hecho en avión durante 2026?' })
    expect(screen.getByLabelText('Palillos y Panderos, música navideña')).toBe(player)

    fireEvent.error(player)
    expect(screen.getByRole('status')).toHaveTextContent('No se pudo cargar el villancico')
  })

  it('mutes the music with the global sound button without changing its volume', async () => {
    const user = userEvent.setup()
    render(<App />)

    const audio = document.querySelector('audio')
    if (!audio) throw new Error('Expected the music player')
    expect(audio.volume).toBe(0.3)
    expect(screen.getByRole('slider', { name: 'Volumen' })).toHaveValue('30')
    fireEvent.change(screen.getByRole('slider', { name: 'Volumen' }), { target: { value: '35' } })
    expect(audio.volume).toBe(0.35)

    await user.click(screen.getByRole('button', { name: 'Sonido activado' }))
    expect(audio.muted).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Activar sonido' }))
    expect(audio.muted).toBe(false)
    expect(audio.volume).toBe(0.35)
  })

  it('moves focus into the quiz and restores it on return to the welcome screen', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))

    const quizHeading = await screen.findByRole('heading', {
      name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
    })
    await waitFor(() => expect(quizHeading).toHaveFocus())

    await user.click(screen.getByRole('button', { name: 'Volver al inicio' }))
    const welcomeHeading = await screen.findByRole('heading', { name: /Los Reyes han preparado/ })
    await waitFor(() => expect(welcomeHeading).toHaveFocus())
  })

  it('opens the gift selection page after the final correct answer', async () => {
    const user = userEvent.setup()
    window.localStorage.removeItem('reyes-lydia:hidden-stars')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))
    await screen.findByRole('heading', {
      name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
    })
    await user.click(screen.getByRole('button', { name: '3 viajes en avión' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Sevilla' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Poznań' }))
    expect(
      screen.queryByRole('heading', { name: '¡Has encontrado las tres estrellas!' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Click para canjear premio' }))

    const giftHeading = await screen.findByRole('heading', { name: 'Tus regalos de Navidad' })
    await waitFor(() => expect(giftHeading).toHaveFocus())
    expect(screen.getByText('0 de 5 regalos descubiertos')).toBeInTheDocument()
  })

  it('unlocks the extra prize after finding the final star on the gift page', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      'reyes-lydia:hidden-stars',
      JSON.stringify(['moments', 'tree', 'fireplace']),
    )
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Encender las luces' }))
    await user.click(screen.getByRole('button', { name: 'Apagar las luces' }))
    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))
    await screen.findByRole('heading', {
      name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
    })
    await user.click(screen.getByRole('button', { name: '3 viajes en avión' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Sevilla' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Poznań' }))

    expect(
      await screen.findByRole('heading', { name: '¡Has encontrado las tres estrellas!' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Click para canjear premio' }))
    await screen.findByRole('heading', { name: 'Tus regalos de Navidad' })
    expect(screen.getByText('0 de 5 regalos descubiertos')).toBeInTheDocument()
    const finalStar = screen.getByRole('button', { name: 'Estrella escondida' })
    expect(finalStar).toHaveClass('hidden-star--lit')

    await user.click(finalStar)
    expect(finalStar).toHaveClass('hidden-star--found', 'hidden-star--lit')
    expect(screen.getByText('0 de 6 regalos descubiertos')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Premio extra bloqueado/ }),
    ).not.toBeInTheDocument()
    window.localStorage.removeItem('reyes-lydia:hidden-stars')
  })
})
