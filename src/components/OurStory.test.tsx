import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import OurStory from './OurStory'
import { daysTogether } from '../content/story'

describe('OurStory', () => {
  it('shows the first chapter of the dedication with its signature', () => {
    render(<OurStory />)

    const chapter = screen.getByRole('article', { name: 'Donde empezó todo' })
    expect(chapter).toHaveTextContent('aquella chica que encontré en Grepolis')
    expect(chapter).toHaveTextContent('Solo sé qué clase de hombre quiero ser.')
    expect(chapter).toHaveTextContent('Carles')
  })

  it('counts calendar days from 26 September 2017', () => {
    expect(daysTogether(new Date(2017, 8, 26, 23, 59))).toBe(0)
    expect(daysTogether(new Date(2017, 8, 27, 0, 1))).toBe(1)
    expect(daysTogether(new Date(2018, 8, 26))).toBe(365)
  })
})
