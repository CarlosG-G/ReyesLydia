import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import IntroLoader, { contractCookieName, trailerDurationMs } from './IntroLoader'

vi.mock('../lib/preloadAssets', () => ({ preloadAssets: () => Promise.resolve() }))

async function finishTrailer() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(trailerDurationMs)
  })
}

describe('IntroLoader', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.cookie = `${contractCookieName}=; max-age=0; path=/`
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('plays the trailer, then asks to accept the contract and remembers it in a cookie', async () => {
    render(<IntroLoader />)

    expect(screen.getByRole('dialog', { name: /los reyes han traído algo especial/i })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Contrato de Reyes' })).not.toBeInTheDocument()

    await finishTrailer()

    expect(screen.getByRole('heading', { name: 'Contrato de Reyes' })).toBeInTheDocument()
    expect(screen.getByText(/© \d{4} Carlos · Todos los derechos reservados/)).toBeInTheDocument()
    const accept = screen.getByRole('button', { name: 'Acepto las cookies y entro' })
    expect(accept).toHaveFocus()

    fireEvent.click(accept)
    expect(document.cookie).toContain(`${contractCookieName}=aceptado`)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('skips the contract for returning visitors and lets them skip the trailer', async () => {
    document.cookie = `${contractCookieName}=aceptado; path=/`
    render(<IntroLoader />)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Saltar intro' }))

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Contrato de Reyes' })).not.toBeInTheDocument()
  })
})
