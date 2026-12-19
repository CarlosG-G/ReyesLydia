import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Memory } from '../content/memories'
import MemoryAlbum from './MemoryAlbum'

const makeMemory = (overrides: Partial<Memory> = {}): Memory => ({
  id: 'memory-1',
  dateLabel: 'Enero 2026',
  dateTime: '2026-01-06',
  title: 'Recuerdo sintético',
  imageSrc: '/assets/test-memory.webp',
  imageAlt: 'Imagen de prueba',
  story: 'Historia sintética del recuerdo.',
  ...overrides,
})

describe('MemoryAlbum', () => {
  it('shows an explicit empty state when there are no memories', () => {
    render(<MemoryAlbum memories={[]} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Este capítulo está esperando nuestros recuerdos.',
    )
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('reveals and hides a memory story with keyboard input', async () => {
    const user = userEvent.setup()
    const memory = makeMemory()
    const { container } = render(<MemoryAlbum memories={[memory]} />)
    const toggle = screen.getByRole('button', {
      name: `Descubrir detalle: ${memory.title}`,
    })
    const image = screen.getByRole('img', { name: memory.imageAlt })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(container.querySelector('time')).toHaveAttribute(
      'datetime',
      memory.dateTime,
    )
    expect(image).toHaveAttribute('loading', 'lazy')

    await user.tab()
    expect(toggle).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(screen.getByText(memory.story)).toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Enter}')
    await waitForElementToBeRemoved(() => screen.queryByText(memory.story))
    expect(screen.queryByText(memory.story)).not.toBeInTheDocument()
  })

  it('shows an accessible fallback when a memory image fails to load', () => {
    const memory = makeMemory()
    render(<MemoryAlbum memories={[memory]} />)

    fireEvent.error(screen.getByRole('img', { name: memory.imageAlt }))

    expect(
      screen.getByRole('img', {
        name: `Imagen no disponible: ${memory.title}`,
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('img', { name: memory.imageAlt }),
    ).not.toBeInTheDocument()
  })

  it('renders many records, long titles, and memories without machine-readable dates', () => {
    const longTitle = 'Momento especial '.repeat(24).trim()
    const memories = Array.from({ length: 12 }, (_, index) =>
      makeMemory({
        id: `memory-${index + 1}`,
        title: index === 0 ? longTitle : `Recuerdo ${index + 1}`,
        dateTime: undefined,
      }),
    )
    const { container } = render(<MemoryAlbum memories={memories} />)

    expect(screen.getAllByRole('button')).toHaveLength(12)
    expect(
      screen.getByRole('button', {
        name: `Descubrir detalle: ${longTitle}`,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(container.querySelector('time')).not.toBeInTheDocument()
  })
})
