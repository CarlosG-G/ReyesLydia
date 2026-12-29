export const relationshipStartDate = new Date(2017, 8, 26)

export type StoryChapter = {
  id: string
  chapter: string
  date: string
  title: string
  paragraphs: string[]
  signature?: string
}

// Añade aquí los siguientes capítulos en orden; no incluyas respuestas del quiz.
export const storyChapters: StoryChapter[] = [
  {
    id: 'donde-empezo-todo',
    chapter: 'Capítulo I',
    date: '26 · 09 · 2017',
    title: 'Donde empezó todo',
    paragraphs: [
      'Lydia y yo empezamos a salir de manera oficial el 26 de septiembre de 2017, según el anillo que llevo puesto. Desde ese instante nos han pasado mil y una cosas, pero jamás hubiera imaginado que, después de 9 años, seguiría amando a aquella chica que encontré en Grepolis como el primer día.',
      'Para mí es mucho más que una pareja: es una compañera de vida, es mi ilusión, mi esperanza y mi camino. Es la persona que más amo en el mundo y la que me da fuerzas cada día.',
      'Es extraño, pero cuando me mira y yo la miro me siento fuerte y, a la vez, débil; me siento emocionado y, al mismo tiempo, aterrorizado. La verdad es que no sé lo que siento. Solo sé qué clase de hombre quiero ser.',
    ],
    signature: 'Carles',
  },
]

export function daysTogether(today: Date, start = relationshipStartDate) {
  const from = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const to = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.max(0, Math.floor((to - from) / 86_400_000))
}
