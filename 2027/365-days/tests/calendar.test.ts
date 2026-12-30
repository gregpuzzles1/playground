import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate, dates, monthOf, countdown, todayIndex, type Day } from '../src/utils/dates'
import { sphere, spiral, galaxy, year, calendarLayout, cell } from '../src/scene/formations'

test('All days are complete and match their themes', () => {
  const data: Day[] = JSON.parse(readFileSync('public/data/days.json', 'utf8'))
  validate(data)
  const themes = [
    'New Beginnings',
    'Love and Kindness',
    'Growth',
    'Renewal',
    'Gratitude',
    'Adventure',
    'Freedom',
    'Creativity',
    'Learning',
    'Change',
    'Thankfulness',
    'Reflection and Hope',
  ]
  data.forEach((d, i) => assert.equal(d.theme, themes[monthOf(i)]))
  for (const key of ['challenge', 'message', 'title', 'date'] as const) {
    assert.equal(new Set(data.map((d) => d[key].toLowerCase().trim())).size, 365)
  }
})
test('365 distinct finite coordinates per formation', () => {
  for (const points of [
    sphere,
    spiral,
    galaxy,
    year,
    calendarLayout(1240, 660, -1).points,
    calendarLayout(340, 470, -1).points,
  ]) {
    assert.equal(points.length, 365)
    assert.ok(points.every((p) => Number.isFinite(p.lengthSq())))
    assert.equal(new Set(points.map((p) => p.toArray().join())).size, 365)
  }
  assert.ok(sphere.every((p) => Math.abs(1 - p.length()) < 1e-8))
})
test('Gregorian month lengths and Sunday-first alignment', () => {
  const counts = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  const starts = [5, 1, 1, 4, 6, 2, 4, 0, 3, 5, 1, 3]
  let i = 0
  counts.forEach((n, m) => {
    for (let d = 0; d < n; d++, i++) {
      const slot = starts[m] + d
      assert.equal(monthOf(i), m)
      assert.equal(dates[i].getDate(), d + 1)
      assert.deepEqual(cell(i), { column: slot % 7, row: Math.floor(slot / 7) })
    }
  })
})
test('Local midnight, countdown, DST and year boundaries', () => {
  const eve = new Date(2026, 11, 31, 23, 59, 59)
  assert.equal(todayIndex(eve), -1)
  assert.deepEqual(countdown(eve), ['00', '00', '00', '01'])
  assert.equal(todayIndex(new Date(+eve + 1000)), 0)
  assert.equal(todayIndex(new Date(2027, 6, 1)), 181)
  assert.equal(todayIndex(new Date(2027, 11, 31, 23, 59)), 364)
  assert.equal(todayIndex(new Date(2028, 0, 1)), 365)
  dates.forEach((d, i) => assert.equal(todayIndex(d), i))
})

test('Month titles, weekday labels and six week rows have separate space', () => {
  // Calendar stage dimensions after subtracting the controls and browser chrome.
  for (const [w, h] of [[960, 230], [948, 240], [960, 260], [1100, 400], [680, 780], [400, 740]]) {
    const layout = calendarLayout(w, h, -1)
    const { titleTop, titleSize, weekdaySize, weekdayCenter, height, dy, center, points } = layout
    assert.equal(layout.mini, false)
    assert.ok(weekdayCenter - weekdaySize / 2 >= titleTop + titleSize + 4 - 1e-6)
    assert.ok(dy >= 12)
    points.forEach((p, i) => {
      const dayCenter = -p.y - center(monthOf(i)).y + height / 2
      assert.ok(dayCenter - dy / 2 >= weekdayCenter + weekdaySize / 2 + 2 - 1e-6)
      assert.ok(dayCenter + dy / 2 <= height * 0.95)
    })
  }
})
