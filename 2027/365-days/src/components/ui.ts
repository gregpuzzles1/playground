import { createElement, type IconNode, X, ChevronLeft, ChevronRight } from 'lucide'
import { colors, dates, first, format, months, monthOf, todayIndex } from '../utils/dates'
import { state } from '../utils/storage'
import { calendarLayout, cell } from '../scene/formations'

export const el = (id: string) => document.getElementById(id)!
export function icon(node: IconNode) {
  const svg = createElement(node)
  svg.setAttribute('aria-hidden', 'true')
  return svg.outerHTML
}
export function button(label: string, node: IconNode, action: () => void, onlyIcon = false) {
  const b = document.createElement('button')
  b.innerHTML = icon(node) + (onlyIcon ? '' : '<span>' + label + '</span>')
  b.setAttribute('aria-label', label)
  if (onlyIcon) b.title = label
  b.onclick = action
  return b
}
let toastTimer = 0
export function toast(message: string) {
  const node = el('toast')
  node.textContent = message
  node.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (node.hidden = true), 4100)
}
export const dialog = el('modal') as HTMLDialogElement
export function modal(title: string) {
  dialog.innerHTML =
    '<div class="titleRow"><h2 id="modalTitle">' + title + '</h2></div><div id="content"></div>'
  dialog.firstElementChild!.append(button('Close', X, () => dialog.close(), true))
  if (!dialog.open) dialog.showModal()
  return el('content')
}
dialog.onclick = (e) => {
  if (e.target !== dialog) return
  const b = dialog.getBoundingClientRect()
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    dialog.close()
}
const week = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
export function datePicker(m: number, onDay: (i: number) => void) {
  const content = modal('Select Date')
  const nav = document.createElement('div')
  nav.className = 'monthNav'
  const select = document.createElement('select')
  select.setAttribute('aria-label', 'Month')
  months.forEach((name, i) => select.add(new Option(name + ' 2027', String(i), false, m === i)))
  // Replacing or refocusing a native select during change can reopen the iOS picker.
  // Keep the dialog and controls mounted and update only the calendar days.
  select.onchange = () => showMonth(Number(select.value))
  const previous = button('Previous month', ChevronLeft, () => showMonth(m - 1), true)
  const next = button('Next month', ChevronRight, () => showMonth(m + 1), true)
  nav.append(previous, select, next)
  const grid = document.createElement('div')
  grid.className = 'dateGrid'
  content.append(nav, grid)

  function showMonth(month: number) {
    m = month
    if (select.selectedIndex !== m) select.selectedIndex = m
    previous.disabled = m === 0
    next.disabled = m === months.length - 1
    grid.innerHTML = week.map((s) => '<span>' + s + '</span>').join('')
    dates.forEach((date, i) => {
      if (monthOf(i) !== m) return
      const b = document.createElement('button')
      b.textContent = String(date.getDate())
      b.setAttribute(
        'aria-label',
        format(i) +
          (state.done.includes(i) ? ', completed' : '') +
          (state.favorites.includes(i) ? ', favorite' : ''),
      )
      b.style.gridColumn = String(cell(i).column + 1)
      if (i === todayIndex()) b.setAttribute('aria-current', 'date')
      b.classList.toggle('done', state.done.includes(i))
      b.classList.toggle('saved', state.favorites.includes(i))
      b.onclick = () => {
        dialog.close()
        onDay(i)
      }
      grid.append(b)
    })
  }

  showMonth(m)
}

// Match the HTML label layer to projected 3D positions, including the first weekday offset.
// Overview cards enlarge as a unit. The picker always offers large individual targets.
export function calendarLabels(
  active: number,
  onMonth: (m: number) => void,
  onDay: (i: number) => void,
) {
  const node = el('calendar')
  const layout = calendarLayout(node.clientWidth, node.clientHeight, active)
  const { width, height, dx, dy, center, points, mini } = layout
  node.replaceChildren()
  const compact = active >= 0 && (dx < 44 || dy < 44)
  months.forEach((name, m) => {
    if (active >= 0 && m !== active) return
    const { x, y } = center(m)
    const card = document.createElement('div')
    card.className = 'monthCard' + (active >= 0 ? ' expanded' : '') + (compact ? ' compact' : '')
    card.style.cssText =
      'left:calc(50% + ' +
      x +
      'px);top:calc(50% + ' +
      y +
      'px);width:' +
      width +
      'px;height:' +
      height +
      'px;--month:' +
      colors[m]
    const head = document.createElement('button')
    head.className = 'monthHead'
    if (active < 0) {
      head.style.paddingTop = layout.titleTop + 'px'
      head.style.fontSize = layout.titleSize + 'px'
      card.style.setProperty('--weekday-size', layout.weekdaySize + 'px')
    }
    head.textContent = name + (active >= 0 ? ' · All months' : '')
    head.setAttribute('aria-label', active >= 0 ? 'Show all months' : 'Enlarge ' + name)
    head.onclick = () => onMonth(active >= 0 ? -1 : m)
    card.append(head)
    if (compact) {
      const pick = document.createElement('button')
      pick.className = 'pickMonth'
      pick.setAttribute('aria-label', 'Choose a date in ' + name)
      pick.onclick = () => datePicker(m, onDay)
      card.append(pick)
    }
    if (!mini) {
      week.forEach((day, j) => {
        const b = document.createElement('span')
        b.textContent = dx < 22 ? day[0] : day
        b.style.left = 'calc(50% + ' + (j - 3) * dx + 'px)'
        b.style.top = layout.weekdayCenter + 'px'
        card.append(b)
      })
      for (let i = first[m]; i < (first[m + 1] || 365); i++) {
        const p = points[i]
        const b = document.createElement(active >= 0 && !compact ? 'button' : 'span')
        b.className = 'dayLabel'
        b.style.cssText =
          'left:calc(50% + ' +
          (p.x - x) +
          'px);top:calc(50% + ' +
          (-p.y - y) +
          'px);width:' +
          dx +
          'px;height:' +
          dy +
          'px'
        b.textContent = String(dates[i].getDate())
        if (active >= 0 && !compact) {
          b.setAttribute('aria-label', format(i))
          b.onclick = () => onDay(i)
          b.title = format(i)
        }
        card.append(b)
      }
    }
    node.append(card)
  })
}
