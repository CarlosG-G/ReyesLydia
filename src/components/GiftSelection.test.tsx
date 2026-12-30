import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { HiddenStarId } from '../content/christmas'
import GiftSelection from './GiftSelection'

function renderGifts({
  onBack = vi.fn(),
  foundStars = [],
  onFindStar = vi.fn(),
}: {
  onBack?: () => void
  foundStars?: HiddenStarId[]
  onFindStar?: (id: HiddenStarId) => void
} = {}) {
  return render(
    <GiftSelection
      onBack={onBack}
      foundStars={foundStars}
      starsGlow={false}
      onFindStar={onFindStar}
    />,
  )
}

function getWrapping(card: HTMLElement) {
  const wrapping = card.querySelector('svg.gift-card__wrapping')
  if (!wrapping) throw new Error('Expected an unopened gift')

  vi.spyOn(wrapping, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 480, 320))
  Object.defineProperty(wrapping, 'setPointerCapture', { value: vi.fn(), configurable: true })
  return wrapping
}

function scratch(wrapping: Element, y: number, endX = 480) {
  const pointer = { pointerId: 1, button: 0, pointerType: 'mouse' }
  fireEvent.pointerDown(wrapping, { ...pointer, clientX: 0, clientY: y })
  fireEvent.pointerMove(wrapping, { ...pointer, clientX: endX, clientY: y })
  fireEvent.pointerUp(wrapping, pointer)
}

describe('GiftSelection', () => {
  it('lets each wrapped gift be scratched open independently', () => {
    renderGifts()

    const titles = [
      'El Barrio + sombrero',
      'Análisis de ADN',
      'Antoñito Molina',
      'El Falla en Sevilla',
      'Mystery Box',
    ]
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(titles.length)

    for (const [index, title] of titles.entries()) {
      const card = within(cards[index])
      const wrapping = getWrapping(cards[index])
      for (const y of [40, 120, 200, 280]) scratch(wrapping, y)

      expect(card.getByRole('heading', { name: title })).toBeInTheDocument()
      if (index < titles.length - 1) {
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(within(cards[index + 1]).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
      }
    }

    expect(screen.getByText('5 de 5 regalos descubiertos')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('¡Has descubierto todos tus regalos!')
  })

  it('distinguishes wrapped gifts without announcing their contents', () => {
    renderGifts()

    for (const [index, article] of screen.getAllByRole('article').entries()) {
      const position = index + 1
      const card = within(article)
      expect(card.getByRole('progressbar', { name: `Papel retirado del regalo ${position}` }))
        .toHaveAttribute('aria-valuenow', '0')
      expect(card.queryByRole('img')).not.toBeInTheDocument()
    }
  })

  it('removes one chain for each found star and explains why the bonus card is locked', async () => {
    const user = userEvent.setup()
    renderGifts({ foundStars: ['moments'] })

    const lockedCard = screen.getByRole('button', {
      name: 'Premio extra bloqueado. 1 de 4 estrellas encontradas.',
    })
    expect(lockedCard).toHaveAttribute('aria-disabled', 'true')
    expect(lockedCard).toHaveTextContent('1 de 4 estrellas encontradas')
    expect(lockedCard.querySelectorAll('.gift-card__chain-lock')).toHaveLength(3)
    expect(lockedCard.querySelector('.gift-card__wrapping')).not.toBeInTheDocument()
    expect(lockedCard.querySelector('[role="progressbar"]')).not.toBeInTheDocument()
    expect(screen.queryByText(/100 €/)).not.toBeInTheDocument()

    await user.click(lockedCard)
    expect(
      within(lockedCard).getByRole('alert'),
    ).toHaveTextContent('Hay que encontrar todas las estrellas escondidas antes.')
  })

  it('reveals the Openbank card only when the hidden-star bonus is unlocked', () => {
    renderGifts({ foundStars: ['moments', 'tree', 'fireplace', 'gift-page'] })

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(6)
    const bonusCard = within(cards[5])
    expect(bonusCard.queryByRole('heading', { name: 'Tarjeta regalo Openbank' })).not.toBeInTheDocument()

    const wrapping = getWrapping(cards[5])
    for (const y of [40, 120, 200, 280]) scratch(wrapping, y)

    expect(
      bonusCard.getByRole('heading', { name: 'Tarjeta regalo Openbank' }),
    ).toBeInTheDocument()
    expect(bonusCard.getByText(/100 €/)).toBeInTheDocument()
    expect(bonusCard.getByText(/tarjeta prepago de Openbank que he puesto a tu nombre/i))
      .toBeInTheDocument()
    expect(screen.getByText('1 de 6 regalos descubiertos')).toBeInTheDocument()
  })

  it('does not count clicks, stationary touches, hover or key presses as scratching', async () => {
    const user = userEvent.setup()
    renderGifts()

    const firstCard = screen.getAllByRole('article')[0]
    const card = within(firstCard)
    const wrapping = getWrapping(firstCard)
    expect(card.queryByRole('button')).not.toBeInTheDocument()
    await user.keyboard('{Enter} ')

    for (const [index, pointerType] of ['mouse', 'touch'].entries()) {
      const pointer = { pointerId: index + 1, pointerType, button: 0, clientX: 120, clientY: 120 }
      fireEvent.pointerDown(wrapping, pointer)
      fireEvent.pointerMove(wrapping, pointer)
      fireEvent.pointerUp(wrapping, pointer)
      fireEvent.click(wrapping)
      fireEvent.pointerMove(wrapping, { ...pointer, clientX: 440 })
    }

    expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    expect(card.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('keeps the gift wrapped at 79% and opens when a touch drag reaches 80%', () => {
    renderGifts()

    const firstCard = screen.getAllByRole('article')[0]
    const card = within(firstCard)
    const wrapping = getWrapping(firstCard)
    for (const y of [40, 120, 200]) scratch(wrapping, y)
    expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '75')

    const touch = { pointerId: 2, pointerType: 'touch', button: 0, clientY: 280 }
    fireEvent.pointerDown(wrapping, { ...touch, clientX: 0 })
    fireEvent.pointerMove(wrapping, { ...touch, clientX: 60 })
    expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '79')
    expect(card.queryByRole('heading')).not.toBeInTheDocument()

    fireEvent.pointerMove(wrapping, { ...touch, clientX: 64 })
    expect(card.getByRole('heading', { name: 'El Barrio + sombrero' })).toBeInTheDocument()
    expect(screen.getByText('1 de 5 regalos descubiertos')).toBeInTheDocument()
  })

  it('returns to the previous screen when requested', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    renderGifts({ onBack })

    await user.click(screen.getByRole('button', { name: 'Volver al inicio' }))

    expect(onBack).toHaveBeenCalledOnce()
  })
})
