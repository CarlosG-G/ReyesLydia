import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TravelQuiz from './TravelQuiz'

describe('TravelQuiz', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reveals three destinations with their photos for answer 3', async () => {
    const user = userEvent.setup()
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    await user.click(
      screen.getByRole('button', { name: '3 viajes en avión' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Tres viajes, tres recuerdos por descubrir.' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(
      screen.getAllByRole('article').map((article) => article.getAttribute('data-destination')),
    ).toEqual(['marruecos', 'canarias', 'polonia'])

    for (const destination of ['Marruecos', 'Canarias', 'Polonia']) {
      expect(screen.getByRole('article', { name: destination })).toBeInTheDocument()
      expect(
        screen.queryByRole('heading', { name: destination, level: 2 }),
      ).not.toBeInTheDocument()
    }

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(3)
    expect(images.every((image) => image.getAttribute('src')?.startsWith('/assets/trips/'))).toBe(true)
    expect(screen.getByRole('button', { name: 'Siguiente pregunta' })).toBeInTheDocument()
  })

  it('continues through the next questions and reveals the Airesur memory', async () => {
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
        name: '¿Dónde vimos esto?',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    const failureScreen = screen.getByRole('alertdialog')
    expect(screen.getByRole('heading', { name: '¡Has fallado esta vez!' })).toBeInTheDocument()

    for (let tap = 0; tap < 10; tap += 1) {
      fireEvent.pointerDown(failureScreen, { button: 0 })
    }

    expect(
      screen.getByRole('heading', {
        name: '¿Dónde vimos esto?',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sevilla' }))
    expect(
      screen.getByRole('heading', { name: '¡Era en Sevilla!' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Una ballena y unos delfines gigantes colgando del techo de Airesur, en Sevilla',
      }),
    ).toHaveAttribute('src', '/assets/trips/sevilla-airesur.jpg')

    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))

    expect(
      screen.getByRole('heading', { name: '¿Dónde ibas con esa cara de dormida?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Lidia con cara de dormida sentada en un tren',
      }),
    ).toHaveAttribute('src', '/assets/trips/praga-tren.jpg')

    await user.click(screen.getByRole('button', { name: 'Varsovia' }))
    const finalFailureScreen = screen.getByRole('alertdialog')

    for (let tap = 0; tap < 10; tap += 1) {
      fireEvent.pointerDown(finalFailureScreen, { button: 0 })
    }

    expect(
      screen.getByRole('heading', { name: '¿Dónde ibas con esa cara de dormida?' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Poznań' }))

    expect(
      screen.getByRole('heading', {
        name: '¡Enhorabuena, has desbloqueado el regalo!',
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(
      screen.queryByRole('img', {
        name: 'Lidia con cara de dormida sentada en el tren rumbo a Poznań',
      }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Carlos y Lidia haciéndose una foto en el espejo del tren en Polonia',
      }),
    ).toHaveAttribute('src', '/assets/trips/polonia-tren-espejo.jpg')
    expect(
      screen.getByRole('img', {
        name: 'Carlos dormido en su asiento del tren en Polonia',
      }),
    ).toHaveAttribute('src', '/assets/trips/polonia-tren-dormido.jpg')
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

  it('keeps keyboard focus in the retry dialog until ten presses recover the question', async () => {
    const user = userEvent.setup()
    const onSoundToggle = vi.fn()
    render(
      <>
        <button type="button" onClick={onSoundToggle}>Activar sonido</button>
        <TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />
      </>,
    )

    await user.click(
      screen.getByRole('button', { name: '2 viajes en avión' }),
    )
    const failureScreen = screen.getByRole('alertdialog')

    expect(failureScreen).toHaveFocus()
    await user.tab({ shift: true })
    expect(failureScreen).toHaveFocus()
    await user.tab()
    expect(failureScreen).toHaveFocus()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')

    await user.keyboard('{Enter}'.repeat(10))

    expect(
      screen.getByRole('heading', {
        name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
      }),
    ).toHaveFocus()
    expect(onSoundToggle).not.toHaveBeenCalled()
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

  it('vibrates and cracks the screen on every retry tap', () => {
    const vibrate = vi.fn(() => true)
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    render(<TravelQuiz onExit={vi.fn()} onRedeem={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: '4 viajes en avión' }))
    const failureScreen = screen.getByRole('alertdialog')
    for (let tap = 0; tap < 3; tap += 1) {
      fireEvent.pointerDown(failureScreen, { button: 0 })
      fireEvent.pointerUp(failureScreen, { button: 0 })
    }
    fireEvent.keyDown(failureScreen, { key: 'Enter' })

    expect(vibrate).toHaveBeenCalledTimes(4)
    expect(failureScreen.querySelectorAll('.travel-quiz__impact')).toHaveLength(4)
    delete (navigator as { vibrate?: unknown }).vibrate
  })

  it('calls onExit when the user returns from the quiz', async () => {
    const user = userEvent.setup()
    const onExit = vi.fn()
    render(<TravelQuiz onExit={onExit} onRedeem={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /volver al inicio/i }))

    expect(onExit).toHaveBeenCalledOnce()
  })
})
