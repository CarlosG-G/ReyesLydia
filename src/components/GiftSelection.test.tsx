import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import GiftSelection from './GiftSelection'

describe('GiftSelection', () => {
  it('lets each wrapped gift be scratched open independently', async () => {
    const user = userEvent.setup()
    render(<GiftSelection onBack={vi.fn()} />)

    expect(
      screen.getByRole('heading', { name: 'Tus regalos de Navidad' }),
    ).toBeInTheDocument()

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(4)

    const firstCard = within(cards[0])
    await user.click(firstCard.getByRole('button', { name: 'Rascar envoltorio' }))
    expect(firstCard.queryByRole('heading', { name: 'Spa capilar' })).not.toBeInTheDocument()

    for (let scratch = 0; scratch < 5; scratch += 1) {
      const scratchButton = firstCard.queryByRole('button', {
        name: 'Rascar envoltorio',
      })
      if (!scratchButton) {
        break
      }

      await user.click(scratchButton)
    }

    expect(
      firstCard.getByRole('heading', { name: 'Spa capilar' }),
    ).toBeInTheDocument()
    expect(
      within(cards[1]).getByRole('button', { name: 'Rascar envoltorio' }),
    ).toBeInTheDocument()
  })

  it('returns to the previous screen when requested', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<GiftSelection onBack={onBack} />)

    await user.click(screen.getByRole('button', { name: 'Volver al inicio' }))

    expect(onBack).toHaveBeenCalledOnce()
  })
})
