import { settings } from '../utils/storage'
export function skyEffects() {
  const sky = document.querySelector<HTMLCanvasElement>('#stars')!
  const fx = document.querySelector<HTMLCanvasElement>('#effects')!
  const ctx = sky.getContext('2d')!,
    overlay = fx.getContext('2d')!
  const stars = Array.from({ length: 2100 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    angle: Math.random() * 6.28,
  }))
  const sparks: { x: number; y: number; vx: number; vy: number; age: number; color: string }[] = []
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    last = 0,
    time = 0,
    raf = 0,
    dirty = true
  function resize() {
    for (const c of [sky, fx]) {
      c.width = innerWidth
      c.height = innerHeight
    }
    dirty = true
  }
  resize()
  const move = (e: PointerEvent) => {
    dx = e.clientX / innerWidth - 0.5
    dy = e.clientY / innerHeight - 0.5
  }
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move)
  function burst(cx: number, cy: number, gold = false) {
    if (settings.reduced) return
    const color = gold ? '#ffda75' : 'hsl(' + Math.random() * 360 + ' 98% 72%)'
    for (let i = 0; i < (settings.economy ? 40 : 95); i++) {
      const theta = Math.random() * Math.PI * 2,
        r = (0.3 + Math.random()) * (gold ? 135 : 220)
      sparks.push({
        x: cx,
        y: cy,
        vx: r * Math.cos(theta),
        vy: r * Math.sin(theta),
        age: 0,
        color: i % 4 ? color : '#ffffff',
      })
    }
  }
  function draw(ms: number) {
    raf = requestAnimationFrame(draw)
    if (document.hidden || (!dirty && (settings.reduced || !settings.particles) && !sparks.length))
      return
    if (ms - last < (settings.economy ? 48 : 30) && !dirty && !sparks.length) return
    const dt = Math.min(0.08, (ms - last) * 0.001)
    last = ms
    dirty = false
    if (!settings.reduced) {
      time += dt
      x += (dx - x) * 0.06
      y += (dy - y) * 0.06
    }
    const w = sky.width,
      h = sky.height
    ctx.clearRect(0, 0, w, h)
    if (settings.particles) {
      ctx.fillStyle = '#d0e3ff'
      const count = settings.economy ? 500 : innerWidth < 700 ? 950 : 2100
      for (let i = 0; i < count; i++) {
        const s = stars[i],
          r = 0.38 + s.z ** 5 * 1.15
        ctx.globalAlpha = 0.12 + s.z * 0.29 + 0.12 * Math.sin(s.angle + time * (0.55 + s.z))
        const sx = (s.x * w + s.z * (x * 21 + time * 0.55) + w) % w,
          sy = s.y * h + s.z * (y * 20 + Math.sin(s.angle + time * 0.28) * 6)
        ctx.fillRect(sx, sy, r, r)
      }
      const t = time % 10.7
      if (t < 1.4 && !settings.reduced) {
        const sx =
            w * (0.26 + 0.71 * Math.abs(Math.sin(Math.floor(time / 10.7) * 34 + 1))) - t * 280,
          sy = h * 0.08 + t * 121
        const trail = ctx.createLinearGradient(sx, sy, sx + 151, sy - 65)
        trail.addColorStop(0, 'white')
        trail.addColorStop(1, 'transparent')
        ctx.globalAlpha = Math.sin((t / 1.4) * Math.PI) * 0.84
        ctx.strokeStyle = trail
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(sx + 151, sy - 65)
        ctx.stroke()
      }
    }
    overlay.clearRect(0, 0, w, h)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.age += dt
      if (p.age > 1.4 || settings.reduced) {
        sparks.splice(i, 1)
        continue
      }
      overlay.globalAlpha = 1 - p.age / 1.4
      overlay.strokeStyle = p.color
      overlay.lineWidth = 2
      overlay.beginPath()
      overlay.moveTo(p.x, p.y)
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 110 * dt
      overlay.lineTo(p.x + p.vx * 0.024, p.y + p.vy * 0.024)
      overlay.stroke()
    }
  }
  raf = requestAnimationFrame(draw)
  return {
    burst,
    refresh() {
      dirty = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    },
  }
}
