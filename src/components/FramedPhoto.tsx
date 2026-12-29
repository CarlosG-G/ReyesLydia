import type { CSSProperties, ImgHTMLAttributes } from 'react'
import './FramedPhoto.css'

type FramedPhotoProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string
  alt: string
  frameClassName?: string
}

/**
 * Shows the whole photo (never crops people) inside a fixed-ratio frame.
 * The empty bands are filled with a blurred copy of the same photo and
 * golden corner ornaments, so the letterbox looks intentional.
 */
export default function FramedPhoto({ src, frameClassName, ...imgProps }: FramedPhotoProps) {
  const style = { '--framed-src': `url("${src}")` } as CSSProperties

  return (
    <span className={['framed-photo', frameClassName].filter(Boolean).join(' ')} style={style}>
      <img src={src} {...imgProps} />
    </span>
  )
}
