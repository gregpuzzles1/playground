export type Day = {
  id: number
  date: string
  theme: string
  title: string
  message: string
  challenge: string
}
export const months =
  'January February March April May June July August September October November December'.split(' ')
export const colors = [
  '#80DEFF',
  '#FF80AB',
  '#69F0AE',
  '#B388FF',
  '#00E676',
  '#FFEE58',
  '#FF5252',
  '#FFB300',
  '#D98952',
  '#FF6D00',
  '#D4A056',
  '#448AFF',
]
export const dates = Array.from({ length: 365 }, (_, i) => new Date(2027, 0, i + 1, 12))
export const first = months.map((_, m) => dates.findIndex((d) => d.getMonth() === m))
export const monthOf = (i: number) => dates[i].getMonth()
export const format = (i: number) => dates[i].toLocaleDateString('en-US', { dateStyle: 'full' })
export const shortDate = (i: number) =>
  dates[i].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
export const two = (n: number) => String(n).padStart(2, '0')
export const iso = (i: number) => '2027-' + two(monthOf(i) + 1) + '-' + two(dates[i].getDate())
export function todayIndex(now = new Date()) {
  if (now.getFullYear() !== 2027) return now.getFullYear() < 2027 ? -1 : 365
  return first[now.getMonth()] + now.getDate() - 1
}
export function countdown(now: Date) {
  const seconds = Math.max(0, Math.ceil((new Date(2027, 0, 1).getTime() - now.getTime()) / 1000))
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ].map(two)
}
export function validate(days: Day[]) {
  if (
    days.length !== 365 ||
    days.some(
      (d, i) =>
        d.id !== i + 1 ||
        d.date !== iso(i) ||
        !d.theme ||
        !d.title?.trim() ||
        !d.message?.trim() ||
        !d.challenge?.trim(),
    )
  )
    throw Error('Invalid day record')
  for (const key of ['message', 'challenge'] as const) {
    if (new Set(days.map((d) => d[key])).size !== 365) throw Error('Duplicate ' + key)
  }
}
