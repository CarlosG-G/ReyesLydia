const oppositionWishReply = 'Sí, yo también espero que apruebes la opo pronto ;)'
export const defaultWishReply = 'Ojalá se cumpla, y que lo vivamos juntos ✨'
const oppositionPattern = /opo/

export function getWishReply(wish: string) {
  const normalized = wish.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return oppositionPattern.test(normalized) ? oppositionWishReply : defaultWishReply
}
