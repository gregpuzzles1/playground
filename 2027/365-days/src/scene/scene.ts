import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { gsap } from 'gsap'
import { sphere, galaxy, spiral, year, scatter, calendarLayout, type Mode } from './formations'
import { createOrbs } from './orbs'
import { monthOf, shortDate, todayIndex } from '../utils/dates'
import { state, settings } from '../utils/storage'

const stage = document.querySelector<HTMLElement>('#stage')!
const canvas = document.querySelector<HTMLCanvasElement>('#space')!
const hit = document.querySelector<HTMLElement>('#hit')!
const tip = document.querySelector<HTMLElement>('#tip')!
const aura = document.querySelector<HTMLElement>('#aura')!
const yearText = document.querySelector<HTMLElement>('#year')!
const indices = sphere.map((_, i) => i)
const zAxis = new T.Vector3(0, 0, 1)
const tilt = new T.Quaternion().setFromAxisAngle(zAxis, 0.34)

export function startScene(onDay: (i: number) => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.z = 6
  const controls = new OrbitControls(camera, hit)
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.085
  controls.minDistance = 2.7
  controls.maxDistance = 9
  const orbs = createOrbs()
  const { mesh, position, flags, info, uniforms } = orbs
  scene.add(mesh)
  const orientation = new T.Quaternion()
  const current = sphere.map((p) => p.clone().applyQuaternion(tilt))
  const source = current.map((p) => p.clone()),
    target = current.map((p) => p.clone())
  const projected = current.map((p) => p.clone())
  const completed = new Uint8Array(365),
    favorites = new Uint8Array(365)
  function refreshStatus() {
    completed.fill(0)
    favorites.fill(0)
    for (const i of state.done) completed[i] = 1
    for (const i of state.favorites) favorites[i] = 1
    dirty = true
  }
  const temp = new T.Vector3(),
    rotation = new T.Quaternion()
  const anim = { t: 1, zoom: 6, fromSize: 1 }
  let mode: Mode | 'Burst' | 'Seed' = 'Sphere',
    width = 0,
    height = 0,
    px = 1,
    baseSize = 1,
    diameter = 1
  let now = todayIndex(),
    filter = -1,
    selected = -1,
    hover = -1,
    activeMonth = -1
  let dirty = true
  const invalidate = () => {
    dirty = true
  }
  refreshStatus()
  controls.addEventListener('change', invalidate)
  let locked = false,
    drag = false,
    pauseUntil = 0,
    clock = 0,
    last = 0,
    raf = 0,
    spin = 0,
    slow = 0,
    quality = 2
  let focusTween: gsap.core.Tween | undefined
  const resize = new ResizeObserver(layout)
  function layout() {
    width = stage.clientWidth
    height = stage.clientHeight
    if (!width || !height) return
    px = Math.min(
      devicePixelRatio,
      settings.economy ? 0.85 : quality,
      Math.sqrt(3600000 / (width * height * 1.5625)),
    )
    renderer.setPixelRatio(px)
    renderer.setSize(width * 1.25, height * 1.25, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const units = (height * 1.25) / (12 * Math.tan((35 * Math.PI) / 360))
    const d = Math.min(width * 0.86, height * 0.93)
    const cal = mode === 'Calendar' ? calendarLayout(width, height, activeMonth) : null
    const model =
      mode === 'Calendar'
        ? cal!.points
        : mode === 'Spiral'
          ? spiral
          : mode === 'Galaxy'
            ? galaxy
            : mode === '2027'
              ? year
              : mode === 'Burst'
                ? scatter
                : sphere
    const scale =
      mode === 'Calendar'
        ? 1
        : mode === '2027'
          ? Math.min(width / 3.67, height / 1.34)
          : mode === 'Galaxy'
            ? Math.min(width * 0.45, height * 0.615)
            : mode === 'Spiral'
              ? Math.min(width * 0.53, height * 0.39)
              : d * 0.493
    diameter = d
    for (const i of indices) {
      target[i].copy(model[i]).multiplyScalar(scale / units)
      if (mode === 'Sphere') target[i].applyQuaternion(tilt)
      if (mode === 'Seed') target[i].set(0, 0, 0)
    }
    baseSize =
      mode === 'Calendar'
        ? Math.min(cal!.dx, cal!.dy) * 0.4
        : mode === '2027'
          ? scale * 0.024
          : Math.max(2.9, d * 0.0109)
    updatePoints()
  }
  function updatePoints() {
    dirty = true
    rotation.setFromAxisAngle(
      mode === 'Sphere' ? sphereAxis : mode === 'Spiral' ? spiralAxis : galaxyAxis,
      spin,
    )
    for (const i of indices) {
      const p = current[i]
      if (anim.t >= 1) p.copy(target[i])
      else {
        const t = T.MathUtils.smootherstep((anim.t - (((i * 17) % 53) / 53) * 0.17) / 0.83, 0, 1)
        p.lerpVectors(source[i], target[i], t)
        const arc = Math.sin(Math.PI * t) * Math.min(1.1, 0.18 * source[i].distanceTo(target[i]))
        p.x += Math.cos(i * 72) * arc
        p.y += Math.sin(i * 72) * arc
        p.z += arc
      }
      if (spin) p.applyQuaternion(rotation)
      p.applyQuaternion(orientation)
      position.setXYZ(i, p.x, p.y, p.z)
    }
    position.needsUpdate = true
  }
  const sphereAxis = new T.Vector3(0, 1, 0).applyQuaternion(tilt)
  const spiralAxis = new T.Vector3(0, 1, 0).applyAxisAngle(new T.Vector3(1, 0, 0), 0.21),
    galaxyAxis = new T.Vector3(0, 1, 0)
      .applyAxisAngle(new T.Vector3(1, 0, 0), 0.59)
      .applyAxisAngle(zAxis, 0.22)
  // Bake the current view into the start points so an interrupted transition
  // keeps each point under the same screen position as the camera recenters.
  function setFormation(next: typeof mode, duration = 2.45, month = -1, arrived?: () => void) {
    focusTween?.kill()
    gsap.killTweensOf(anim)
    const inverse = camera.quaternion.clone().invert()
    for (const i of indices) source[i].copy(current[i]).applyQuaternion(inverse)
    anim.fromSize = uniforms.size.value / (8 * px)
    anim.zoom = camera.position.length()
    controls.enableDamping = false
    controls.reset()
    controls.enableDamping = true
    camera.position.set(0, 0, anim.zoom)
    orientation.identity()
    spin = 0
    mode = next
    activeMonth = month
    hover = -1
    tip.hidden = true
    anim.t = 0
    layout()
    const quick = settings.reduced || duration === 0
    gsap.to(anim, {
      t: 1,
      zoom: 6,
      duration: quick ? 0 : duration,
      ease: 'none',
      onUpdate() {
        camera.position.set(0, 0, anim.zoom)
        camera.lookAt(0, 0, 0)
        updatePoints()
      },
      onComplete() {
        if (selected >= 0) focus(selected)
        arrived?.()
      },
    })
  }
  function focus(i: number) {
    focusTween?.kill()
    if (i < 0 || mode === 'Calendar' || mode === '2027' || anim.t < 1) return
    const start = orientation.clone()
    const goal = new T.Quaternion()
      .setFromUnitVectors(temp.copy(current[i]).normalize(), camera.position.clone().normalize())
      .multiply(start)
    const view = { t: 0 }
    focusTween = gsap.to(view, {
      t: 1,
      duration: settings.reduced ? 0 : 0.86,
      ease: 'power2.inOut',
      onUpdate() {
        orientation.slerpQuaternions(start, goal, view.t)
        updatePoints()
      },
    })
  }
  function frame(ms: number) {
    raf = requestAnimationFrame(frame)
    if (document.hidden || !width || !height) {
      last = ms
      return
    }
    const delta = Math.min((ms - last) / 1000, 0.1)
    last = ms
    if (delta > 0.044) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 55 && quality > 1) {
      quality -= 0.5
      layout()
      slow = 0
    }
    const motion = !settings.reduced
    if (motion) clock += delta
    const free = anim.t === 1 && mode !== 'Calendar' && mode !== '2027' && mode !== 'Seed'
    controls.enabled = free && !locked
    controls.enableDamping = motion
    if (free) controls.update()
    if (!motion && !dirty) return
    dirty = false
    if (
      free &&
      motion &&
      !drag &&
      selected < 0 &&
      hover < 0 &&
      ms > pauseUntil &&
      settings.rotation
    ) {
      spin += delta * 0.067 * settings.speed
      updatePoints()
    }
    camera.updateMatrixWorld()
    const globe = mode === 'Sphere' && anim.t > 0.79
    const opacity = globe ? Math.min(1, (anim.t - 0.79) * 5) : 0
    const zoom = 6 / camera.position.length()
    const size = diameter * zoom + 'px'
    if (stage.style.getPropertyValue('--diameter') !== size)
      stage.style.setProperty('--diameter', size)
    aura.style.opacity = String(opacity)
    yearText.style.opacity = String(opacity * (selected < 0 ? 1 : 0.12))
    uniforms.time.value = clock
    uniforms.glow.value = settings.glow
    uniforms.size.value =
      T.MathUtils.lerp(anim.fromSize, baseSize, T.MathUtils.smoothstep(anim.t, 0, 1)) * 8 * px
    uniforms.calendar.value = Number(mode === 'Calendar')
    uniforms.blue.value = mode === 'Seed' ? 1 : 0
    for (const i of indices) {
      const v = projected[i].copy(current[i]).project(camera)
      v.x = (0.5 + v.x * 0.625) * width
      v.y = (0.5 - v.y * 0.625) * height
      const chosen = i === selected,
        over = i === hover
      const depth =
        temp.copy(current[i]).applyMatrix4(camera.matrixWorldInverse).z + camera.position.length()
      const distant = mode === 'Sphere' && depth < 0
      let light = distant ? 0.36 : 1,
        scale = distant ? 0.74 : 1
      if (i < now && !completed[i]) light *= 0.52
      if (filter >= 0 && monthOf(i) !== filter) light *= 0.13
      if (selected >= 0) light *= 0.49
      if (
        globe &&
        Math.abs(v.x - width / 2) < diameter * zoom * 0.25 &&
        Math.abs(v.y - height / 2) < diameter * zoom * 0.085
      )
        light *= selected < 0 ? 0.16 : 1
      if (chosen || over || i === now) {
        light = 1.24
        scale = chosen ? 1.65 : 1.34
      }
      if (mode === 'Seed') {
        light = i ? 0 : 1
        scale = i ? 0 : 2.5
      }
      if (mode === 'Burst' && i === 0) scale = 2.5 - 1.5 * anim.t
      if (mode === 'Burst' && i > 0)
        light *= Math.min(1, Math.max(0, anim.t * 1.5 - (i / 365) * 0.55))
      if (mode === 'Seed') flags.setXYZW(i, 0, 0, 0, 0)
      else flags.setXYZW(i, completed[i], +(i === now), favorites[i], +(chosen || over))
      info.setXYZ(i, i, scale, light)
      if (over) {
        tip.style.left = Math.min(width - 44, Math.max(44, v.x)) + 'px'
        tip.style.top = v.y - 22 + 'px'
      }
    }
    flags.needsUpdate = info.needsUpdate = true
    renderer.render(scene, camera)
  }
  function pick(e: PointerEvent) {
    const rect = stage.getBoundingClientRect()
    const x = e.clientX - rect.left,
      y = e.clientY - rect.top
    let closest = -1,
      best = e.pointerType === 'touch' ? 24 : Math.max(10, baseSize * 1.6)
    for (const i of indices) {
      const p = projected[i]
      // Screen-space picking handles precise billboards at any zoom.
      const dist = Math.hypot(p.x - x, p.y - y) + (filter >= 0 && monthOf(i) !== filter ? 8 : 0)
      if (dist < best) {
        closest = i
        best = dist
      }
    }
    return closest
  }
  function highlight(i: number) {
    dirty = true
    hover = i
    tip.hidden = i < 0
    hit.style.cursor = i < 0 ? 'grab' : 'pointer'
    if (i >= 0) {
      tip.textContent = shortDate(i)
      hit.setAttribute(
        'aria-label',
        shortDate(i) + ', 2027. Arrow keys browse days. Enter opens the day.',
      )
    }
  }
  let x = 0,
    y = 0,
    multiTouch = false
  const pointers = new Set<number>()
  hit.onpointerdown = (e) => {
    pointers.add(e.pointerId)
    multiTouch = pointers.size > 1
    hit.setPointerCapture(e.pointerId)
    x = e.clientX
    y = e.clientY
    drag = true
    highlight(-1)
    focusTween?.kill()
  }
  hit.onpointermove = (e) => {
    if (!drag && !locked && e.pointerType === 'mouse') highlight(pick(e))
  }
  hit.onpointerleave = () => highlight(-1)
  hit.onpointercancel = (e) => {
    pointers.delete(e.pointerId)
    drag = pointers.size > 0
  }
  hit.onpointerup = (e) => {
    pointers.delete(e.pointerId)
    drag = pointers.size > 0
    pauseUntil = performance.now() + 2200
    if (locked || multiTouch || Math.hypot(x - e.clientX, y - e.clientY) > 7) return
    const i = pick(e)
    if (i >= 0) onDay(i)
  }
  hit.onwheel = () => {
    pauseUntil = performance.now() + 2400
  }
  hit.onfocus = () => {
    if (!locked && hit.matches(':focus-visible'))
      highlight(selected >= 0 ? selected : Math.max(0, Math.min(now, 364)))
  }
  hit.onblur = () => highlight(-1)
  hit.onkeydown = (e) => {
    if (locked) return
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    }
    if (e.key in delta) {
      e.preventDefault()
      highlight((Math.max(hover, 0) + delta[e.key] + 365) % 365)
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onDay(Math.max(hover, 0))
    }
  }
  layout()
  updatePoints()
  resize.observe(stage)
  raf = requestAnimationFrame(frame)
  return {
    setFormation,
    layout,
    highlight,
    refreshStatus,
    lock(value: boolean) {
      locked = value
      hit.inert = value
      highlight(-1)
    },
    select(i: number) {
      selected = i
      highlight(-1)
      focus(i)
    },
    filter(m: number) {
      filter = m
      dirty = true
    },
    date(i: number) {
      if (now !== i) dirty = true
      now = i
    },
    wave() {
      gsap.fromTo(
        uniforms.wave,
        { value: -0.18 },
        { value: 1.2, duration: settings.reduced ? 0 : 2 },
      )
    },
    coordinates(i: number) {
      const r = stage.getBoundingClientRect()
      return [r.left + projected[i].x, r.top + projected[i].y]
    },
    dispose() {
      cancelAnimationFrame(raf)
      gsap.killTweensOf([anim, uniforms.wave])
      focusTween?.kill()
      controls.dispose()
      resize.disconnect()
      mesh.geometry.dispose()
      mesh.material.dispose()
      renderer.dispose()
    },
  }
}
