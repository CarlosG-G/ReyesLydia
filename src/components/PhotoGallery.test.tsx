import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Memory } from '../content/memories'
import FramedPhoto from './FramedPhoto'
import PhotoGallery from './PhotoGallery'
import PhotoLightbox from './PhotoLightbox'

const photos: Memory[] = [
  {
    id: 'a',
    dateLabel: '2026',
    title: 'Cena en Valencia',
    imageSrc: '/a.jpg',
    imageAlt: 'Cena junto al mar',
    story: 'La mejor paella del año.',
  },
  {
    id: 'b',
    dateLabel: '2026',
    title: 'Nieve en Andorra',
    imageSrc: '/b.jpg',
    imageAlt: 'Muñeco de nieve',
    story: 'Frío por fuera, calentitos por dentro.',
  },
]

describe('PhotoGallery', () => {
  it('shows an empty wall when there are no photos', () => {
    render(<PhotoGallery photos={[]} />)
    expect(screen.getByRole('status')).toHaveTextContent('Las paredes están listas')
  })

  it('opens a photo with its story and browses the exhibition', async () => {
    const user = userEvent.setup()
    render(
      <>
        <PhotoGallery photos={photos} />
        <PhotoLightbox />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Ampliar foto: Cena en Valencia' }))
    expect(screen.getByRole('dialog', { name: 'Cena en Valencia' })).toHaveTextContent(
      'La mejor paella del año.',
    )

    await user.click(screen.getByRole('button', { name: 'Foto siguiente' }))
    expect(screen.getByRole('dialog', { name: 'Nieve en Andorra' })).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('dialog', { name: 'Cena en Valencia' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens any framed photo of the page in the magic lightbox', async () => {
    const user = userEvent.setup()
    const onCardClick = vi.fn()
    render(
      <>
        <button type="button" onClick={onCardClick}>
          <FramedPhoto src="/c.jpg" alt="Atardecer en la playa" />
        </button>
        <PhotoLightbox />
      </>,
    )

    await user.click(screen.getByRole('img', { name: 'Atardecer en la playa' }))
    const dialog = screen.getByRole('dialog', { name: 'Atardecer en la playa' })
    expect(dialog.querySelector('img')).toHaveAttribute('src', '/c.jpg')
    expect(onCardClick).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Cerrar foto' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
