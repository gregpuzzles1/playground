import { T, scene, group, put, motion, batch, pi, sin, cos, min, max, glow, V } from './studio.js'
import { createScene } from './scene.js'
import { sky } from './night.js'
import { OrbitControls } from './vendor/OrbitControls.js'
import { music } from './sound.js'
const $ = (s) => document.querySelector(s)
let canvas = $('canvas')
const card = $('main'),
  hint = $('aside'),
  status = $('#status')
const preference = matchMedia('(prefers-reduced-motion: reduce)')
let paused = preference.matches,
  muted = true,
  drag = false,
  clock = 0,
  idle = 0,
  phase = 0,
  dirty = true,
  last = 0
function label(selector, active, title) {
  const el = $(selector)
  el.title = title
  el.setAttribute('aria-label', title)
  el.setAttribute('aria-pressed', active)
}
function setPause(value) {
  paused = value
  label('#pause', paused, paused ? 'Resume animation' : 'Pause animation')
  dirty = true
}
setPause(paused)
preference.addEventListener('change', (e) => setPause(e.matches))
$('#pause').onclick = () => setPause(!paused)
$('#sound').onclick = async () => {
  try {
    await music(muted)
    muted = !muted
    label('#sound', !muted, muted ? 'Enable sound' : 'Mute sound')
  } catch {
    status.textContent = 'Sound is unavailable in this browser.'
  }
}
function fullscreen() {
  let active = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    card.classList.contains('expanded')
  )
  label('#full', active, active ? 'Exit fullscreen' : 'Enter fullscreen')
}
document.addEventListener('fullscreenchange', fullscreen)
document.addEventListener('webkitfullscreenchange', fullscreen)
$('#full').onclick = async () => {
  const enter = card.requestFullscreen || card.webkitRequestFullscreen,
    exit = document.exitFullscreen || document.webkitExitFullscreen
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) await exit.call(document)
    else if (
      card.classList.contains('expanded') ||
      !enter ||
      (!document.fullscreenEnabled && !document.webkitFullscreenEnabled)
    )
      card.classList.toggle('expanded')
    else await enter.call(card)
  } catch {
    card.classList.toggle('expanded')
  }
  fullscreen()
}
function init(context) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const { camera, setSky } = createScene(renderer),
    orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = false
  orbit.rotateSpeed = 0.63
  orbit.zoomSpeed = 0.74
  orbit.minPolarAngle = pi * 0.37
  orbit.maxPolarAngle = pi * 0.527
  orbit.maxDistance = 10.95
  orbit.minDistance = 4.73
  let targetY,
    slope,
    distance = 9.6,
    framing = 0,
    home = true
  function reset() {
    home = true
    orbit.target.set(0, targetY, 0.45)
    camera.position.set(0, targetY + distance * Math.sin(slope), 0.45 + distance * cos(slope))
    orbit.update()
    phase = 0
    idle = 0
    dirty = true
  }
  function size() {
    let w = card.clientWidth,
      h = card.clientHeight,
      asp = w / h,
      port = asp <= 1 || (w <= 1000 && h > 600),
      short = h <= 600 && !port
    const ratio = min(devicePixelRatio, 2, Math.sqrt(2150000 / (w * h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    const height = max(port ? 9.44 : short ? 8.75 : 8.3, 5.66 / asp)
    targetY = port ? 1.84 : short ? 1.954 : 1.986
    slope = 0.096
    camera.aspect = asp
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(height / (2 * distance)))
    framing = port ? 0.036 : 0
    camera.setViewOffset(w, h, 0, framing * h, w, h)
    camera.updateProjectionMatrix()
    let starY = port ? 0.265 : short ? 0.27 : 0.257
    setSky(
      ratio,
      Math.tan(Math.atan(((0.5 - starY - framing) * height) / distance) - slope),
      height / 8.3,
    )
    if (home) reset()
    dirty = true
  }
  size()
  new ResizeObserver(size).observe(card)
  function touch() {
    idle = 0
    phase = 0
    home = false
    hint.classList.add('gone')
    dirty = true
  }
  orbit.addEventListener('start', () => {
    drag = true
    touch()
  })
  orbit.addEventListener('end', () => {
    drag = false
    touch()
  })
  orbit.addEventListener('change', () => (dirty = true))
  function rotate(a, b, zoom = 1) {
    let v = camera.position.clone().sub(orbit.target),
      s = new T.Spherical().setFromVector3(v)
    s.theta += a
    s.phi += b
    s.radius *= zoom
    camera.position.setFromSpherical(s).add(orbit.target)
    orbit.update()
  }
  $('#reset').onclick = () => {
    reset()
    status.textContent = 'View reset to the manger.'
  }
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key == 'Escape') {
      card.classList.remove('expanded')
      fullscreen()
    }
    let key = {
      ArrowLeft: [-0.091, 0],
      ArrowRight: [0.091, 0],
      ArrowUp: [0, -0.06],
      ArrowDown: [0, 0.06],
      '+': [0, 0, 0.9],
      '=': [0, 0, 0.9],
      '-': [0, 0, 1.11],
    }[e.key]
    if (key) {
      e.preventDefault()
      touch()
      rotate(...key)
    }
    if (e.key == 'Home') {
      e.preventDefault()
      reset()
    }
  })
  canvas.addEventListener('webglcontextrestored', () => {
    dirty = true
  })
  document.addEventListener('visibilitychange', () => {
    last = 0
    dirty = true
  })
  function frame(ms) {
    requestAnimationFrame(frame)
    if (document.hidden || (paused && !dirty) || (!dirty && ms - last < 1000 / 42)) return
    let dt = last ? min(0.12, (ms - last) / 1000) : 0
    last = ms
    if (!paused) {
      clock += dt
      if (!drag) idle += dt
      if (idle > 5.5) {
        let old = phase
        phase += dt * 0.137
        rotate(0.051 * (sin(phase) - sin(old)), 0)
      }
    }
    for (let fn of motion) fn(clock)
    let focus = targetY * Math.min(1, orbit.getDistance() / distance + 0.23)
    camera.position.y += focus - orbit.target.y
    orbit.target.y = focus
    sky.position.copy(camera.position)
    renderer.render(scene, camera)
    dirty = false
  }
  requestAnimationFrame(frame)
  setTimeout(() => hint.classList.add('gone'), 6800)
}
function fallback() {
  import('./stills.js').then(({ stills }) => {
    stills(
      canvas,
      card,
      () => paused,
      () => hint.classList.add('gone'),
    )
    status.textContent =
      'Using pre-rendered views of the Nativity. Use left and right to rotate, up and down to zoom.'
    setTimeout(() => hint.classList.add('gone'), 6800)
  })
}
const gl = canvas.getContext('webgl2', {
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
})
if (gl) {
  try {
    init(gl)
  } catch (error) {
    console.error(error)
    const replacement = canvas.cloneNode()
    canvas.replaceWith(replacement)
    canvas = replacement
    fallback()
  }
} else fallback()
