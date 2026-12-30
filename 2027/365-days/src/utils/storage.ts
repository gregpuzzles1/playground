const defaults = {
  rotation: true,
  speed: 1,
  sound: false,
  particles: true,
  glow: 1,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  economy: false,
}
const initial = {
  settings: defaults,
  favorites: [] as number[],
  done: [] as number[],
  visited: false,
}
const key = 'possibility:2027:v1'
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    const valid = (list: unknown) =>
      Array.isArray(list) ? list.filter((i) => Number.isInteger(i) && i >= 0 && i < 365) : []
    return {
      ...initial,
      visited: !!saved.visited,
      settings: { ...defaults, ...saved.settings } as typeof defaults,
      favorites: valid(saved.favorites) as number[],
      done: valid(saved.done) as number[],
    }
  } catch {
    return initial
  }
}
export const state = restore()
export const settings = state.settings
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
export function toggleDay(list: number[], i: number) {
  if (list.includes(i)) {
    list.splice(list.indexOf(i), 1)
    return false
  }
  list.push(i)
  return true
}
