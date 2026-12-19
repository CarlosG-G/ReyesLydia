export interface Memory {
  id: string
  dateLabel: string
  dateTime?: string
  title: string
  imageSrc: string
  imageAlt: string
  story: string
}

export const memories: readonly Memory[] = []
