import { useState } from 'react'
import { Heart } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { daysTogether, storyChapters } from '../content/story'
import './OurStory.css'

export default function OurStory() {
  const prefersReducedMotion = useReducedMotion()
  const [days] = useState(() => daysTogether(new Date()))

  return (
    <section className="our-story" aria-labelledby="our-story-title">
      <p className="welcome-section__eyebrow">NUESTRA HISTORIA</p>
      <h2 id="our-story-title">Desde aquel 26 de septiembre</h2>
      <p className="our-story__counter">
        <Heart size={15} aria-hidden="true" />
        <span>
          <strong>{days.toLocaleString('es-ES')}</strong> días juntos
        </span>
      </p>

      <ol className="our-story__chapters">
        {storyChapters.map((chapter) => (
          <motion.li
            className="our-story__chapter"
            key={chapter.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <article aria-labelledby={`${chapter.id}-title`}>
              <header className="our-story__chapter-header">
                <span className="our-story__ring" aria-hidden="true" />
                <p>
                  {chapter.chapter} <span aria-hidden="true">·</span> <time>{chapter.date}</time>
                </p>
                <h3 id={`${chapter.id}-title`}>{chapter.title}</h3>
              </header>
              {chapter.paragraphs.map((paragraph) => (
                <p className="our-story__text" key={paragraph.slice(0, 24)}>
                  {paragraph}
                </p>
              ))}
              {chapter.signature ? <p className="our-story__signature">{chapter.signature}</p> : null}
            </article>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
