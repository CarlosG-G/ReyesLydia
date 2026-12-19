import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TravelQuiz from './TravelQuiz'

describe('TravelQuiz', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reveals three destinations with three local placeholder images each for answer 3', async () => {
    const user = userEvent.setup()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    await user.click(
      screen.getByRole('button', { name: '3 viajes en avión' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Tres viajes, tres recuerdos por descubrir.' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)

    for (const destination of ['Marruecos', 'Canarias', 'Polonia']) {
      expect(
        screen.getByRole('heading', { name: destination, level: 2 }),
      ).toBeInTheDocument()
    }

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(9)
    expect(images.every((image) => image.getAttribute('src')?.startsWith('/assets/trips/'))).toBe(true)
    expect(screen.getByRole('button', { name: 'Siguiente pregunta' })).toBeInTheDocument()
  })

  it('continues through the next questions and reveals the Big Ben memory', async () => {
    const user = userEvent.setup()
    const onRedeem = vi.fn()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={onRedeem} />)

    await user.click(screen.getByRole('button', { name: '3 viajes en avión' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))

    expect(
      screen.getByRole('heading', {
        name: '¿Cuál fue el segundo destino de nuestros viajes de 2026?',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))

    expect(
      screen.getByRole('heading', {
        name: 'Este año, ¿dónde hemos visto una réplica del Big Ben? (en persona)',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ninguna' }))
    const failureScreen = screen.getByRole('alertdialog')
    expect(screen.getByRole('heading', { name: '¡Has fallado esta vez!' })).toBeInTheDocument()

    for (let tap = 0; tap < 10; tap += 1) {
      fireEvent.pointerDown(failureScreen, { button: 0 })
    }

    expect(
      screen.getByRole('heading', {
        name: 'Este año, ¿dónde hemos visto una réplica del Big Ben? (en persona)',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    expect(
      screen.getByRole('heading', { name: '¡La réplica estaba en Canarias!' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Ilustración provisional de una réplica del Big Ben en Canarias',
      }),
    ).toHaveAttribute('src', '/assets/trips/big-ben-canarias.svg')

    await user.click(screen.getByRole('button', { name: 'Ver vídeo de los buggies' }))
    expect(screen.getByRole('status')).toHaveTextContent('Vídeo pendiente de añadir')
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))

    expect(
      screen.getByRole('heading', { name: 'Esta foto, ¿dónde crees que me la hice?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Imagen provisional de un tren durante nuestro viaje a Praga',
      }),
    ).toHaveAttribute('src', '/assets/trips/praga-tren.svg')

    await user.click(screen.getByRole('button', { name: 'Polonia' }))
    const finalFailureScreen = screen.getByRole('alertdialog')

    for (let tap = 0; tap < 10; tap += 1) {
      fireEvent.pointerDown(finalFailureScreen, { button: 0 })
    }

    expect(
      screen.getByRole('heading', { name: 'Esta foto, ¿dónde crees que me la hice?' }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Ninguna de las anteriores' }),
    )

    expect(
      screen.getByRole('heading', {
        name: '¡Enhorabuena, has desbloqueado el regalo!',
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    await user.click(
      screen.getByRole('button', { name: 'Click para canjear premio' }),
    )
    expect(onRedeem).toHaveBeenCalledOnce()
  })

  it.each([4, 2])('shows the broken-screen retry state for the wrong answer %i', async (answer) => {
    const user = userEvent.setup()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    await user.click(
      screen.getByRole('button', { name: `${answer} viajes en avión` }),
    )

    const failureScreen = screen.getByRole('alertdialog')
    expect(screen.getByRole('heading', { name: '¡Has fallado esta vez!' })).toBeInTheDocument()
    expect(screen.getByText(/10 veces en menos de 3 segundos/)).toBeInTheDocument()

    for (let tap = 0; tap < 9; tap += 1) {
      fireEvent.pointerDown(failureScreen, { button: 0 })
    }

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '9')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    fireEvent.pointerDown(failureScreen, { button: 0 })

    expect(
      screen.getByRole('heading', {
        name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
      }),
    ).toBeInTheDocument()
  })

  it('allows the ten retry taps to be entered with the keyboard', async () => {
    const user = userEvent.setup()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    await user.click(
      screen.getByRole('button', { name: '2 viajes en avión' }),
    )
    const failureScreen = screen.getByRole('alertdialog')

    for (let press = 0; press < 10; press += 1) {
      fireEvent.keyDown(failureScreen, { key: 'Enter', repeat: false })
    }

    expect(
      screen.getByRole('heading', {
        name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
      }),
    ).toBeInTheDocument()
  })

  it('starts a new three-second retry window after progress expires', () => {
    vi.useFakeTimers()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: '4 viajes en avión' }))
    const failureScreen = screen.getByRole('alertdialog')
    fireEvent.pointerDown(failureScreen, { button: 0 })

    act(() => {
      vi.advanceTimersByTime(3001)
    })

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')

    for (let tap = 0; tap < 9; tap += 1) {
      fireEvent.pointerDown(failureScreen, { button: 0 })
    }

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '9')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    fireEvent.pointerDown(failureScreen, { button: 0 })

    expect(
      screen.getByRole('heading', {
        name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
      }),
    ).toBeInTheDocument()
  })

  it('calls onExit when the user returns from the quiz', async () => {
    const user = userEvent.setup()
    const onExit = vi.fn()
    render(<TravelQuiz onExit={onExit} onRedeem={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /volver al inicio/i }))

    expect(onExit).toHaveBeenCalledOnce()
  })
})
