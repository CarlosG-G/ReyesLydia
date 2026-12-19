import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App quiz flow', () => {
  it('shows the welcome story before the quiz call to action at the bottom', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Pequeños momentos, mucha magia' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Que esta noche se quede contigo' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Empezar el quiz' }).closest('section'),
    ).toHaveAttribute('id', 'welcome-finale')
  })

  it('opens the travel quiz from the welcome screen', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))

    expect(
      await screen.findByRole('heading', {
        name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
      }),
    ).toBeInTheDocument()
  })

  it('opens the gift selection page after the final correct answer', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Empezar el quiz' }))
    await screen.findByRole('heading', {
      name: '¿Cuántos viajes hemos hecho en avión durante 2026?',
    })
    await user.click(screen.getByRole('button', { name: '3 viajes en avión' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(screen.getByRole('button', { name: 'Canarias' }))
    await user.click(screen.getByRole('button', { name: 'Ver vídeo de los buggies' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente pregunta' }))
    await user.click(
      screen.getByRole('button', { name: 'Ninguna de las anteriores' }),
    )
    await user.click(screen.getByRole('button', { name: 'Click para canjear premio' }))

    expect(
      await screen.findByRole('heading', { name: 'Tus regalos de Navidad' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(4)
  })
})
