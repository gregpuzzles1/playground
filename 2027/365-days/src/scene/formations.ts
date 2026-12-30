import { Path, Vector3 } from 'three'
import { dates, first, monthOf } from '../utils/dates'

export const modes = ['Sphere', 'Spiral', 'Galaxy', 'Calendar', '2027'] as const
export type Mode = (typeof modes)[number]
const tau = Math.PI * 2
const angle = Math.PI * (3 - Math.sqrt(5))
const range = (f: (i: number) => Vector3) => dates.map((_, i) => f(i))
export const sphere = range((i) => {
  const y = 1 - (2 * (i + 0.5)) / 365,
    r = Math.sqrt(1 - y * y)
  return new Vector3(Math.cos(angle * i) * r, y, Math.sin(angle * i) * r)
})
export const spiral = range((i) => {
  const t = i / 364,
    a = t * 5.7 * tau,
    r = 0.68 + 0.13 * Math.cos(t * tau)
  return new Vector3(Math.cos(a) * r, 1.03 * (2 * t - 1), Math.sin(a) * r)
}).map((v) => v.applyAxisAngle(new Vector3(1, 0, 0), 0.21))
export const galaxy = range((i) => {
  const r = Math.sqrt((i + 0.9) / 365)
  const a = ((i % 5) * tau) / 5 - r * 5.6 + 0.11 * Math.sin(i * 39.4)
  return new Vector3(
    r * Math.cos(a),
    (0.024 + 0.08 * (1 - r)) * Math.sin(i * 22.8),
    r * Math.sin(a),
  )
    .applyAxisAngle(new Vector3(1, 0, 0), 0.59)
    .applyAxisAngle(new Vector3(0, 0, 1), 0.22)
})

// Sample parallel contours of four custom, rounded block numerals by arc length.
// Exact allocations keep strokes dense without extending the shorter seven.
function numeral(digit: string, offset: number, count: number) {
  const p = new Path()
  if (digit === '2') {
    p.moveTo(-0.31, 0.27)
    p.bezierCurveTo(-0.29, 0.63, 0.33, 0.64, 0.31, 0.24)
    p.bezierCurveTo(0.3, -0.03, -0.22, -0.18, -0.31, -0.5)
    p.lineTo(0.33, -0.5)
  } else if (digit === '0') {
    p.moveTo(0, 0.52)
    p.bezierCurveTo(0.42, 0.52, 0.42, -0.52, 0, -0.52)
    p.bezierCurveTo(-0.42, -0.52, -0.42, 0.52, 0, 0.52)
  } else {
    p.moveTo(-0.33, 0.5)
    p.lineTo(0.33, 0.5)
    p.bezierCurveTo(0.19, 0.25, -0.09, -0.1, -0.13, -0.52)
  }
  const lanes = digit === '7' ? 4 : 3,
    points: Vector3[] = []
  for (let lane = 0; lane < lanes; lane++) {
    const length = Math.floor((count + lane) / lanes)
    const delta = (lane - (lanes - 1) / 2) * 0.057
    for (let j = 0; j < length; j++) {
      const t = j / (digit === '0' ? length : length - 1)
      const v = p.getPointAt(t),
        tangent = p.getTangentAt(t)
      points.push(new Vector3(offset + v.x - delta * tangent.y, v.y + delta * tangent.x, 0))
    }
  }
  return points
}
export const year = [
  ...numeral('2', -1.38, 94),
  ...numeral('0', -0.46, 96),
  ...numeral('2', 0.46, 94),
  ...numeral('7', 1.38, 81),
]
export const scatter = range(
  (i) => new Vector3(Math.sin(i * 73) * 1.65, Math.cos(i * 8.3) * 1.1, Math.sin(i * 30) * 1.85),
)

export function cell(i: number) {
  const slot = dates[first[monthOf(i)]].getDay() + dates[i].getDate() - 1
  return { column: slot % 7, row: Math.floor(slot / 7) }
}
export function calendarLayout(w: number, h: number, month: number) {
  const cols = month >= 0 ? 1 : w / h > 1.85 ? 6 : w / h > 1.08 ? 4 : w / h > 0.72 ? 3 : 2
  const rows = month >= 0 ? 1 : 12 / cols
  const width = Math.min(w / cols, (h / rows) * 1.54, month >= 0 ? 570 : 325)
  const height = Math.min(h / rows, width * 1.22, month >= 0 ? 530 : 310)
  const dx = (width * 0.88) / 7
  const mini = month < 0 && (height < 115 || dx < 15)

  // Reserve separate lines for the heading and weekdays, even in a short iPad viewport.
  // The HTML labels and 3D orbs must use the same six week rows.
  const titleTop = height * 0.044
  const titleSize = Math.min(15, Math.max(12, Math.min(height * 0.115, width * 0.135)))
  const weekdaySize = 12
  const overview = month < 0 && !mini
  const weekdayCenter = overview
    ? Math.max(height * 0.21, titleTop + titleSize + 4 + weekdaySize / 2)
    : height * 0.21
  const gridTop = overview
    ? Math.max(height * 0.265, weekdayCenter + weekdaySize / 2 + 2)
    : height * 0.265
  const dy = (height * 0.945 - gridTop) / 6
  const center = (m: number) => ({
    x: month >= 0 ? (m - month) * w : ((m % cols) - (cols - 1) / 2) * width,
    y: month >= 0 ? 0 : (Math.floor(m / cols) - (rows - 1) / 2) * height,
  })
  const points = range((i) => {
    const { x, y } = center(monthOf(i)),
      { column, row } = cell(i)
    const dayCenter = gridTop + (row + 0.5) * dy
    return new Vector3(x + (column - 3) * dx, -(y - height / 2 + dayCenter), 0)
  })
  return {
    width, height, dx, dy, center, points, mini,
    titleTop, titleSize, weekdaySize, weekdayCenter,
  }
}
