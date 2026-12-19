import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { MemoryTree, WishFireplace } from './ChristmasMagic'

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

  it('burns a trimmed wish, stores it and caps its length', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<WishFireplace soundOn={false} />)
    const input = screen.getByLabelText('Escribe un deseo para el año que viene')

    expect(input).toHaveAttribute('maxLength', '140')
    await user.type(input, '  Viajar juntos  ')
    await user.click(screen.getByRole('button', { name: 'Lanzar al fuego' }))

    expect(input).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent('Tu deseo sube al cielo')
    expect(screen.getByRole('list', { name: 'Deseos guardados' })).toHaveTextContent(
      'Viajar juntos',
    )

    unmount()
    render(<WishFireplace soundOn={false} />)
    expect(screen.getByRole('list', { name: 'Deseos guardados' })).toHaveTextContent(
      'Viajar juntos',
    )
  })

  it('ignores corrupted stored wishes', () => {
    window.localStorage.setItem('reyes-lydia:wishes', '{not json')
    render(<WishFireplace soundOn={false} />)

    expect(screen.queryByRole('list', { name: 'Deseos guardados' })).not.toBeInTheDocument()
  })

  it('re-enables the fireplace after the burn animation', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WishFireplace soundOn={false} />)

    await user.type(screen.getByLabelText('Escribe un deseo para el año que viene'), 'Uno')
    await user.click(screen.getByRole('button', { name: 'Lanzar al fuego' }))
    await user.type(screen.getByLabelText('Escribe un deseo para el año que viene'), 'Dos')
    expect(screen.getByRole('button', { name: 'Lanzar al fuego' })).toBeDisabled()

    act(() => {
      vi.advanceTimersByTime(1900)
    })
    expect(screen.getByRole('button', { name: 'Lanzar al fuego' })).toBeEnabled()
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
    expect(screen.getAllByRole('button', { name: 'Estrella encontrada' })[0]).toBeDisabled()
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
