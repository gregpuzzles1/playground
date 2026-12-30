import './style.css'
import { gsap } from 'gsap'
import {
  Sparkles,
  Orbit,
  Globe2,
  CalendarDays,
  Settings2,
  Heart,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  CalendarSearch,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Share2,
  Star,
  Check,
  Focus,
  PartyPopper,
  Hash,
  Tornado,
  Sun,
  Palette,
} from 'lucide'
import { startScene } from './scene/scene'
import { skyEffects } from './scene/sky'
import { modes, type Mode } from './scene/formations'
import {
  validate,
  format,
  shortDate,
  monthOf,
  months,
  colors,
  todayIndex,
  countdown,
  type Day,
} from './utils/dates'
import { state, settings, save, toggleDay } from './utils/storage'
import { unlock, cue } from './utils/audio'
import { el, icon, button, modal, dialog, datePicker, calendarLabels, toast } from './components/ui'

gsap.ticker.lagSmoothing(1500, 80)
const body = document.body,
  detail = el('detail'),
  welcome = el('welcome'),
  skip = el('skip'),
  controls = el('controls')
const sky = skyEffects()
let scene: ReturnType<typeof startScene> | undefined
let days: Day[] = [],
  selected = -1,
  month = -1,
  zoomMonth = -1,
  mode: Mode = 'Sphere'
let now = todayIndex(),
  cinematic = false,
  opened = false
let timeline: gsap.core.Timeline | undefined, randomTween: gsap.core.Timeline | undefined
let returnFocus: HTMLElement | null = null
let expanded = innerWidth > 1000 && innerHeight > 790
let waitingForCalendar = false
const mobile = () => innerWidth <= 760 || innerHeight <= 550
const initialDay = () => Math.min(364, Math.max(0, todayIndex()))
const saveState = () => {
  scene?.refreshStatus()
  if (!save()) toast('Your browser blocked storage. Changes last only for this visit.')
}

const hide = (id: string, value: boolean) => (el(id).hidden = value)
const setURL = (i: number) => {
  const url = new URL(location.href)
  if (i >= 0) url.searchParams.set('date', days[i].date)
  else url.searchParams.delete('date')
  history.replaceState(null, '', url)
}
function applySettings() {
  body.classList.toggle('reduced', settings.reduced)
  sky.refresh()
  scene?.layout()
  drawTools()
  if (opened) drawView()
}
function drawTools() {
  const tools = el('tools')
  const sound = button(
    settings.sound ? 'Mute sound' : 'Enable sound',
    settings.sound ? Volume2 : VolumeX,
    () => {
      settings.sound = !settings.sound
      unlock()
      saveState()
      drawTools()
      el('sound').focus({ preventScroll: true })
      if (settings.sound) cue('day')
    },
    true,
  )
  sound.id = 'sound'
  const full = button(
    document.fullscreenElement ? 'Exit full screen' : 'Full screen',
    document.fullscreenElement ? Minimize : Maximize,
    async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        toast('Full screen is unavailable in this browser.')
      }
    },
    true,
  )
  tools.replaceChildren()
  if (opened) tools.append(button('Favorites', Heart, () => collection(false)))
  tools.append(sound)
  if (opened) tools.append(button('Settings', Settings2, preferences, true))
  if (document.fullscreenEnabled) tools.append(full)
}
function collection(done: boolean) {
  const list = done ? state.done : state.favorites
  const content = modal(done ? 'Completed challenges' : 'Favorites')
  if (!list.length) {
    content.innerHTML =
      '<p class="empty">' +
      (done
        ? 'Mark a challenge complete to see your golden stars here.'
        : 'Use the heart on any day to save it here.') +
      '</p>'
    return
  }
  for (const i of [...list].sort((a, b) => a - b)) {
    const row = document.createElement('div')
    row.className = 'savedRow'
    const go = document.createElement('button')
    go.innerHTML = '<small>' + shortDate(i) + '</small>' + days[i].title
    go.onclick = () => {
      dialog.close()
      openDay(i)
    }
    const remove = button(
      (done ? 'Undo completion for ' : 'Remove favorite for ') + shortDate(i),
      X,
      () => {
        toggleDay(list, i)
        saveState()
        drawCount()
        collection(done)
        if (selected === i) renderDay(i)
        dialog.querySelector('button')?.focus()
      },
      true,
    )
    row.append(go, remove)
    content.append(row)
  }
}
function preferences() {
  const node = modal('Settings')
  const entries: [keyof typeof settings, string][] = [
    ['rotation', 'Automatic rotation'],
    ['speed', 'Rotation speed'],
    ['sound', 'Sound effects'],
    ['particles', 'Background particles'],
    ['glow', 'Glow intensity'],
    ['reduced', 'Reduced motion'],
    ['economy', 'Lower graphics quality'],
  ]
  for (const [key, label] of entries) {
    const row = document.createElement('label')
    row.textContent = label
    const field = document.createElement('input')
    if (key === 'glow' || key === 'speed') {
      field.type = 'range'
      field.min = key === 'glow' ? '0' : '.2'
      field.max = key === 'glow' ? '2' : '3'
      field.step = '.1'
      field.value = String(settings[key])
      field.oninput = () => {
        settings[key] = +field.value
        saveState()
      }
    } else {
      field.type = 'checkbox'
      field.checked = settings[key]
      field.onchange = () => {
        settings[key] = field.checked
        if (key === 'sound') {
          unlock()
          cue('day')
        }
        saveState()
        applySettings()
      }
    }
    row.append(field)
    node.append(row)
  }
  const note = document.createElement('p')
  note.className = 'finePrint'
  note.textContent =
    'Reduced motion pauses rotation and skips movement between views. Use arrow keys on the sky to browse days, Enter to open, and Escape to close.'
  node.append(note)
  if (scene)
    node.append(
      button('Replay introduction', RotateCcw, () => {
        dialog.close()
        intro()
      }),
    )
  node.append(
    button('Replay New Year’s celebration', PartyPopper, () => {
      dialog.close()
      celebrate()
    }),
  )
}
function drawView() {
  const view = el('viewTools')
  const paused = !settings.rotation || settings.reduced
  const rotation = button(
    paused ? 'Resume rotation' : 'Pause rotation',
    paused ? Play : Pause,
    () => {
      settings.rotation = !settings.rotation
      saveState()
      drawView()
      el('rotation').focus()
    },
    true,
  )
  rotation.id = 'rotation'
  rotation.disabled = settings.reduced || mode === 'Calendar' || mode === '2027' || selected >= 0
  if (settings.reduced) rotation.title = 'Rotation paused for reduced motion'
  const reset = button(
    'Reset camera',
    Focus,
    () => {
      closeDay(false)
      changeMode(mode, -1, 1.1)
    },
    true,
  )
  view.replaceChildren(rotation, reset)
  view.hidden = !scene
}
function setMonthFilter(value: number) {
  month = value
  scene?.filter(month)
  if (mode === 'Calendar' && zoomMonth !== month) changeMode(mode, month)
  else drawLegend()
}

function drawLegend() {
  const node = el('legend')
  const active = mode === 'Calendar' ? zoomMonth : month
  const toggle = button(
    expanded || active < 0 ? 'Months' : months[active],
    expanded ? ChevronUp : ChevronDown,
    () => {
      expanded = !expanded
      if (!expanded && active >= 0) setMonthFilter(-1)
      else drawLegend()
      el('toggleMonths').focus()
    },
  )
  toggle.id = 'toggleMonths'
  if (expanded && active >= 0) {
    toggle.title = 'Show the whole year'
    toggle.setAttribute('aria-description', 'Clear the month filter and close the menu')
  }
  toggle.setAttribute('aria-expanded', String(expanded))
  toggle.insertAdjacentHTML('afterbegin', icon(Palette))
  node.replaceChildren(toggle)
  if (!expanded) return
  const list = document.createElement('div')
  list.id = 'months'
  list.setAttribute('role', 'group')
  list.setAttribute('aria-label', 'Filter by month')
  months.forEach((name, value) => {
    const option = document.createElement('button')
    option.dataset.month = String(value)
    option.style.setProperty('--month', colors[value])
    option.textContent = name
    option.setAttribute('aria-label', name)
    option.setAttribute('aria-pressed', String(active === value))
    option.onclick = () => {
      if (mobile() || innerWidth < 1060) expanded = false
      setMonthFilter(active === value ? -1 : value)
      const target = expanded
        ? node.querySelector<HTMLButtonElement>(`[data-month="${value}"]`)
        : el('toggleMonths')
      target?.focus()
    }
    list.append(option)
  })
  node.append(list)
}
function drawCount() {
  el('completed').innerHTML =
    icon(Star) + '<span>' + state.done.length + ' / 365</span><span> completed</span>'
  el('completed').setAttribute('aria-label', state.done.length + ' completed challenges')
}
function updateClock() {
  const date = new Date(),
    day = todayIndex(date),
    previous = now
  scene?.date(day)
  now = day
  if (previous === -1 && day === 0) celebrate()
  if (previous === day && day >= 0 && el('progress').childElementCount) return
  const node = el('progress')
  if (day < 0) {
    const units = ['d', 'h', 'm', 's']
    node.innerHTML =
      icon(Sparkles) +
      '<span>2027 begins in</span><strong>' +
      countdown(date)
        .map((n, i) => n + units[i])
        .join(' ') +
      '</strong>'
  } else {
    const pct = (Math.min(365, day + 1) / 3.65).toFixed(1)
    node.innerHTML =
      '<span>' +
      (day === 365 ? '2027 complete' : shortDate(day) + ', 2027') +
      '</span><div class="track"><i style="width:' +
      pct +
      '%"></i></div><strong>Day ' +
      Math.min(day + 1, 365) +
      ' of 365 · ' +
      pct +
      '%</strong><span class="remaining">' +
      Math.max(364 - day, 0) +
      ' days remaining</span>'
  }
}
function labels() {
  if (mode !== 'Calendar' || !opened || waitingForCalendar || (selected >= 0 && mobile())) return
  calendarLabels(zoomMonth, (m) => changeMode('Calendar', m), openDay)
}
function changeMode(next: Mode, m = -1, duration = 2.4) {
  randomTween?.kill()
  if (selected >= 0) closeDay(false)
  if (next === 'Calendar' && month !== m) {
    month = -1
    scene?.filter(-1)
  }
  mode = next
  zoomMonth = m
  body.dataset.mode = mode
  const buttons = el('formations').querySelectorAll('button')
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(modes[i] === mode)))

  el('calendar').replaceChildren()
  waitingForCalendar = next === 'Calendar'
  if (next === 'Calendar' && mobile()) expanded = false
  const arrived = () => {
    waitingForCalendar = false
    labels()
  }
  // Keep the currently visible sphere orientation as the welcome layout opens.
  if (scene && !(duration === 0 && next === 'Sphere')) {
    scene.setFormation(next, duration, m, arrived)
  } else arrived()
  scene?.lock(next === 'Calendar')
  drawView()
  drawLegend()
  if (duration > 1.5) cue('move')
}
function setupControls() {
  const icons = [Globe2, Tornado, Orbit, CalendarDays, Hash]
  modes.forEach((name, i) => {
    const b = button(name, icons[i], () => changeMode(name))
    b.disabled = !scene && name !== 'Calendar'
    el('formations').append(b)
  })
  if (!scene) {
    el('formations').hidden = true
    el('legend').hidden = true
    el('hit').inert = true
  }
  el('navigate').append(
    button('Today', Sun, () => {
      openDay(initialDay())
      if (now === -1) toast('2027 hasn’t started yet. Here’s January 1.')
      if (now === 365) toast('2027 has ended. Here’s December 31.')
    }),
    button('Random Day', Shuffle, () => {
      randomTween?.kill()
      const choice = Math.floor(Math.random() * 365)
      if (settings.reduced || !scene || mode === 'Calendar') {
        openDay(choice)
        return
      }
      if (selected >= 0) closeDay(false)
      randomTween = gsap.timeline()
      for (let j = 0; j < 7; j++)
        randomTween.call(() => scene?.highlight(Math.floor(Math.random() * 365)), [], j * 0.095)
      randomTween.call(() => openDay(choice), [], 0.78)
    }),
    button('Select Date', CalendarSearch, () =>
      datePicker(
        selected >= 0
          ? monthOf(selected)
          : zoomMonth >= 0
            ? zoomMonth
            : month >= 0
              ? month
              : monthOf(initialDay()),
        openDay,
      ),
    ),
  )
  el('completed').onclick = () => collection(true)
  el('explore').onclick = () => enter(true)
  skip.onclick = () => enter(true)
  document.addEventListener('fullscreenchange', drawTools)
  document.addEventListener('keydown', (e) => {
    if (dialog.open) return
    if (e.key === 'Escape') {
      if (cinematic) enter(true)
      else if (selected >= 0) closeDay()
      else if (mode === 'Calendar' && zoomMonth !== -1) changeMode('Calendar')
      else {
        expanded = false
        drawLegend()
      }
    }
  })
  document.addEventListener('pointerdown', (e) => {
    if (expanded && (mobile() || innerWidth < 1060) && !el('legend').contains(e.target as Node)) {
      expanded = false
      drawLegend()
    }
    unlock()
  })
  document.addEventListener('keydown', unlock)
  let resizeTimer = 0
  new ResizeObserver(() => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(labels, 60)
  }).observe(el('stage'))
  let wasMobile = mobile()
  window.addEventListener('resize', () => {
    if (mobile() && expanded) {
      expanded = false
      drawLegend()
    }
    if (mobile() !== wasMobile && mode === 'Calendar' && selected >= 0) {
      scene?.setFormation(mobile() ? 'Sphere' : 'Calendar', 0.5, zoomMonth, labels)
    }
    wasMobile = mobile()
  })
}
async function shareDay(day: Day) {
  const text = day.title + ' — ' + day.message,
    url = location.href
  try {
    if (navigator.share) {
      await navigator.share({ title: day.title, text, url })
      return
    }
    await navigator.clipboard.writeText(text + '\n' + url)
    toast('Message and link copied')
  } catch (error) {
    if ((error as Error).name === 'AbortError') return
    const box = document.createElement('textarea')
    box.value = text + '\n' + url
    box.readOnly = true
    box.setAttribute('aria-label', 'Message and link')
    modal('Copy this day').append(box)
    box.select()
  }
}
function renderDay(i: number) {
  const day = days[i],
    saved = state.favorites.includes(i),
    complete = state.done.includes(i)
  detail.style.setProperty('--month', colors[monthOf(i)])
  detail.innerHTML =
    '<div class="titleRow"><span>' +
    format(i) +
    '</span></div>' +
    '<div class="meta">Day ' +
    day.id +
    ' of 365 &nbsp; · &nbsp; ' +
    day.theme +
    '</div>' +
    '<h2 id="detailTitle" tabindex="-1">' +
    day.title +
    '</h2><p>' +
    day.message +
    '</p>' +
    '<div class="challenge"><b>' +
    icon(Sparkles) +
    ' Today’s Challenge</b><p>' +
    day.challenge +
    '</p></div>' +
    '<div class="actions"></div><div class="steps"></div>'
  detail.querySelector('.titleRow')!.append(button('Close day', X, () => closeDay(), true))
  const fav = button(saved ? 'Saved' : 'Save Favorite', Heart, () => {
    toggleDay(state.favorites, i)
    saveState()
    renderDay(i)
    el('saveDay').focus()
  })
  fav.id = 'saveDay'
  fav.setAttribute('aria-pressed', String(saved))
  const finish = button(
    complete ? 'Challenge Complete' : 'Mark Challenge Complete',
    complete ? Star : Check,
    () => {
      if (toggleDay(state.done, i)) {
        cue('star')
        const [x, y] = scene?.coordinates(i) || [innerWidth * 0.4, innerHeight * 0.32]
        sky.burst(x, y, true)
      }
      saveState()
      drawCount()
      renderDay(i)
      el('finish').focus()
    },
  )
  finish.id = 'finish'
  finish.setAttribute('aria-pressed', String(complete))
  if (complete) finish.title = 'Undo completion'
  const share = button('Share', Share2, () => shareDay(day))
  detail.querySelector('.actions')!.append(fav, share, finish)
  const prev = button('Previous Day', ChevronLeft, () => openDay(i - 1))
  const next = button('Next Day', ChevronRight, () => openDay(i + 1))
  prev.disabled = i === 0
  next.disabled = i === 364
  detail.querySelector('.steps')!.append(prev, next)
}
function openDay(i: number) {
  if (!opened || i < 0 || i >= 365) return
  randomTween?.kill()
  if (selected < 0) returnFocus = document.activeElement as HTMLElement
  if (month >= 0 && month !== monthOf(i)) {
    month = -1
    scene?.filter(-1)
  }
  if (mode === 'Calendar' && zoomMonth !== monthOf(i)) changeMode(mode, monthOf(i), 1)
  // The small sheet leaves room for a focused sphere above it.
  if (mode === 'Calendar' && mobile()) {
    waitingForCalendar = false
    scene?.setFormation('Sphere', 0.82)
  }
  selected = i
  setURL(i)
  body.classList.add('reading')
  scene?.select(i)
  cue('day')
  renderDay(i)
  drawView()
  drawLegend()
  const first = detail.hidden
  detail.hidden = false
  detail.scrollTop = 0
  el('detailTitle').setAttribute(
    'aria-label',
    format(i) + '. ' + days[i].title + '. ' + days[i].theme + '. Day ' + days[i].id + ' of 365.',
  )
  el('detailTitle').focus({ preventScroll: true })
  if (first && !settings.reduced)
    gsap.fromTo(
      detail,
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.43, clearProps: 'transform,opacity' },
    )
}
function closeDay(focus = true) {
  if (selected < 0) return
  selected = -1
  setURL(-1)
  scene?.select(-1)
  detail.hidden = true
  body.classList.remove('reading')
  drawView()
  if (mode === 'Calendar') {
    waitingForCalendar = true
    if (scene)
      scene.setFormation('Calendar', mobile() ? 0.8 : 0.36, zoomMonth, () => {
        waitingForCalendar = false
        labels()
      })
    else {
      waitingForCalendar = false
      labels()
    }
  }
  if (focus) {
    if (returnFocus?.isConnected && returnFocus !== body) returnFocus.focus({ preventScroll: true })
    else el('navigate').querySelector('button')?.focus()
  }
}
function prepare() {
  timeline?.kill()
  randomTween?.kill()
  if (dialog.open) dialog.close()
  closeDay(false)
  month = -1
  scene?.filter(-1)
  cinematic = true
  opened = false
  mode = 'Sphere'
  body.dataset.mode = ''
  body.classList.remove('welcome')
  body.classList.add('cinematic')
  scene?.lock(true)
  el('calendar').replaceChildren()
  welcome.hidden = controls.hidden = true
  skip.hidden = false
  hide('happy', true)
  drawTools()
  gsap.set(['#space', '#welcome', '#happy', '#controls'], { clearProps: 'opacity,transform' })
}
function showWelcome() {
  cinematic = false
  skip.hidden = true
  welcome.hidden = false
  body.classList.remove('cinematic')
  body.classList.add('welcome')
  if (!settings.reduced) gsap.fromTo(welcome, { opacity: 0 }, { opacity: 1, duration: 1.4 })
}
function intro() {
  prepare()
  skip.textContent = 'Skip Intro'
  if (settings.reduced) {
    scene?.setFormation('Sphere', 0)
    showWelcome()
    return
  }
  gsap.set(['#aura', '#year'], { opacity: 0 })
  scene?.setFormation('Seed', 0)
  timeline = gsap.timeline()
  timeline
    .fromTo('#space', { opacity: 0 }, { opacity: 1, duration: 2.15, ease: 'power2.in' }, 0.25)
    .call(() => scene?.setFormation('Burst', 2.35), [], 2.55)
    .call(() => scene?.setFormation('2027', 2.8), [], 5.05)
    .call(() => scene?.wave(), [], 7.65)
    .call(() => scene?.setFormation('Sphere', 2.85), [], 10.1)
    .call(showWelcome, [], 13.04)
}
function enter(animate = false) {
  const wasPlaying = cinematic
  timeline?.kill()
  body.classList.remove('welcome', 'cinematic')
  cinematic = false
  opened = true
  hide('happy', true)
  skip.hidden = welcome.hidden = true
  controls.hidden = false
  gsap.set('#space', { clearProps: 'opacity' })
  if (animate && !settings.reduced)
    gsap.fromTo(controls, { opacity: 0 }, { opacity: 1, duration: 0.8 })
  if (!state.visited) {
    state.visited = true
    saveState()
  }
  if (!scene) {
    body.classList.add('fallback')
    changeMode('Calendar', monthOf(initialDay()), 0)
    toast('Calendar mode is available without WebGL. Select Date opens every day of 2027.')
  } else changeMode('Sphere', -1, wasPlaying ? 1.25 : 0)
  drawTools()
  drawCount()
  if (animate && document.activeElement === skip)
    el('navigate').querySelector('button')?.focus({ preventScroll: true })
}
function celebrate() {
  prepare()
  skip.textContent = 'Skip celebration'
  cue('year')
  hide('happy', false)
  scene?.setFormation('2027', 2.45)
  timeline = gsap.timeline()
  if (settings.reduced) {
    timeline.call(() => enter(), [], 3.5)
    return
  }
  timeline
    .fromTo('#happy', { opacity: 0 }, { opacity: 1, duration: 1.3 }, 0.5)
    .call(() => scene?.wave(), [], 1.9)
  for (let j = 0; j < 13; j++)
    timeline.call(
      () =>
        sky.burst(
          innerWidth * (0.09 + 0.82 * Math.random()),
          innerHeight * (0.15 + 0.58 * Math.random()),
        ),
      [],
      0.28 + j * 0.41,
    )
  timeline
    .to('#happy', { opacity: 0, duration: 1 }, 5.3)
    .call(() => scene?.setFormation('Sphere', 2.7), [], 5.8)
    .call(
      () => {
        cinematic = false
        enter(true)
      },
      [],
      8.6,
    )
}
async function init() {
  el('explore').insertAdjacentHTML('afterbegin', icon(Sparkles))
  const response = await fetch('./data/days.json')
  days = await response.json()
  validate(days)
  const requestedDate = new URL(location.href).searchParams.get('date')
  const link = days.findIndex((d) => d.date === requestedDate)
  try {
    if (
      (el('space') as HTMLCanvasElement).getContext('webgl2', {
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      })
    )
      scene = startScene(openDay)
  } catch {
    scene = undefined
  }
  setupControls()
  applySettings()
  updateClock()
  window.setInterval(updateClock, 1000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock()
  })
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      sky.dispose()
      scene?.dispose()
    }
  })
  if (link >= 0 || state.visited || !scene) {
    enter()
    if (link >= 0) openDay(link)
  } else intro()
  body.classList.add('ready')
}
init().catch(() => {
  body.classList.add('ready')
  el('explore').textContent = 'Reload calendar'
  el('explore').onclick = () => location.reload()
  toast('Couldn’t load the calendar. Please check your connection and reload.')
})
