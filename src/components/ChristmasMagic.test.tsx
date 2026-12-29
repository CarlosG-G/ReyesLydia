import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { MemoryTree, WishFireplace } from './ChristmasMagic'
import { getWishReply } from '../lib/wishReply'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('MemoryTree', () => {
  it('opens an ornament message and counts each ornament only once', async () => {
    const user = userEvent.setup()
    render(<MemoryTree soundOn={false} />)

    expect(screen.getByText('0 de 5 bolas abiertas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir bola: Para ti' }))
    await user.click(screen.getByRole('button', { name: 'Abrir bola: Para ti' }))

    expect(screen.getByRole('heading', { name: 'Gracias' })).toBeInTheDocument()
    expect(screen.getByText('1 de 5 bolas abiertas')).toBeInTheDocument()
  })
})

describe('WishFireplace', () => {
  it('rejects empty and whitespace-only wishes', async () => {
    const user = userEvent.setup()
    render(<WishFireplace soundOn={false} />)
    const submit = screen.getByRole('button', { name: 'Lanzar al fuego' })

    expect(submit).toBeDisabled()
    await user.type(screen.getByLabelText('Escribe un deseo para el año que viene'), '   ')
    expect(submit).toBeDisabled()
  })

  it('animates a trimmed wish without saving it', async () => {
    const user = userEvent.setup()
    const { baseElement } = render(<WishFireplace soundOn={false} />)
    const input = screen.getByLabelText('Escribe un deseo para el año que viene')

    expect(input).toHaveAttribute('maxLength', '140')
    await user.type(input, '  Viajar juntos  ')
    await user.click(screen.getByRole('button', { name: 'Lanzar al fuego' }))

    expect(input).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent('Tu deseo sube al cielo')
    expect(
      Array.from(baseElement.querySelectorAll('.fireplace__letter'), (letter) => letter.textContent),
    ).toEqual(Array.from('Viajarjuntos'))
    expect(window.localStorage.getItem('reyes-lydia:wishes')).toBeNull()
    expect(screen.queryByText('Tu cielo de deseos')).not.toBeInTheDocument()
  })

  it('does not display wishes saved by an earlier version', () => {
    window.localStorage.setItem('reyes-lydia:wishes', JSON.stringify(['Viajar juntos']))
    render(<WishFireplace soundOn={false} />)

    expect(screen.queryByText('Viajar juntos')).not.toBeInTheDocument()
  })

  it('reveals the reply after the letters fly and replays on the next wish', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { baseElement } = render(<WishFireplace soundOn={false} />)

    await user.type(screen.getByLabelText('Escribe un deseo para el año que viene'), 'Aprobar la oposición')
    await user.click(screen.getByRole('button', { name: 'Lanzar al fuego' }))
    expect(baseElement.querySelector('.fireplace__flight')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('status')).not.toHaveTextContent('apruebes la opo')
    await user.type(screen.getByLabelText('Escribe un deseo para el año que viene'), 'Dos')
    expect(screen.getByRole('button', { name: 'Lanzar al fuego' })).toBeDisabled()

    act(() => {
      vi.advanceTimersByTime(2700)
    })
    expect(baseElement.querySelector('.fireplace__flight')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lanzar al fuego' })).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sí, yo también espero que apruebes la opo pronto ;)',
    )

    await user.click(screen.getByRole('button', { name: 'Lanzar al fuego' }))
    expect(screen.getByRole('status')).toHaveTextContent('Tu deseo sube al cielo')
    expect(screen.getByRole('status')).not.toHaveTextContent('apruebes la opo')
  })

  it('only mentions the opposition when the wish is about it', () => {
    expect(getWishReply('Que apruebe la OPO')).toContain('apruebes la opo')
    expect(getWishReply('Sacar plaza en las oposiciones')).toContain('apruebes la opo')
    expect(getWishReply('Viajar a Japón')).toBe('Ojalá se cumpla, y que lo vivamos juntos ✨')
    expect(getWishReply('Comprar un sofá opulento')).not.toContain('apruebes la opo')
  })
})

describe('Home magic', () => {
  it('reveals the secret after finding all three hidden stars', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText('0 de 3 estrellas escondidas')).toBeInTheDocument()
    for (const star of screen.getAllByRole('button', { name: 'Estrella escondida' })) {
      await user.click(star)
    }

    expect(screen.getByText('3 de 3 estrellas escondidas')).toBeInTheDocument()
    expect(screen.getByText(/tres estrellas que guiaron a los Reyes/)).toBeInTheDocument()
    expect(screen.getByText(/se llaman los Tres Reyes Magos/)).toBeInTheDocument()
    expect(document.querySelectorAll('.stars-progress__star--lit')).toHaveLength(3)
    expect(document.querySelector('.stars-progress__line')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Estrella encontrada' })[0]).toBeDisabled()
  })

  it('teases a wish for each hidden star in the order they are found', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const replies = [
        'No, no te voy a comprar un iPhone…',
        'No insistas, que no va a caer…',
        '¿No puedes pedir algo más barato?',
      ]

      for (const reply of replies) {
        act(() => {
          screen.getAllByRole('button', { name: 'Estrella escondida' })[0].click()
        })
        expect(screen.getByText('Cierra los ojos y pídele un deseo…')).toBeInTheDocument()
        act(() => {
          vi.advanceTimersByTime(2600)
        })
        expect(screen.getByText(reply)).toBeInTheDocument()
        act(() => {
          vi.advanceTimersByTime(5200)
        })
        expect(screen.queryByText(reply)).not.toBeInTheDocument()
      }
    } finally {
      vi.useRealTimers()
    }
  })

  it('toggles the Christmas lights', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Encender las luces' }))
    expect(screen.getByRole('button', { name: 'Apagar las luces' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
