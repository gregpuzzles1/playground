// Access to the same Nativity on devices where the graphics driver disables WebGL.
// Each view is a camera render from scene.js. Load only the angles a visitor needs.
export function stills(canvas, card, isPaused, interact) {
  const ctx = canvas.getContext('2d'),
    pointers = new Map(),
    cache = new Map()
  let w,
    h,
    phone,
    compact,
    frame,
    image,
    angle = 0,
    zoom = 1,
    t = 0,
    last = 0,
    idle = 0,
    shift = 0,
    dirty = true
  function load(i) {
    const src = 'assets/' + (phone ? 'mobile' : 'views') + '/' + ((i + 36) % 36) + '.webp'
    let img = cache.get(src)
    if (!img) {
      img = new Image()
      cache.set(src, img)
      img.onload = () => {
        if (img === frame) {
          image = img
          dirty = true
        }
      }
      img.src = src
      if (cache.size > 10) cache.delete(cache.keys().next().value)
    }
    return img
  }
  function update() {
    const i = ((Math.round(angle) % 36) + 36) % 36
    frame = load(i)
    if (frame.complete && frame.naturalWidth) image = frame
    load(i - 1)
    load(i + 1)
    dirty = true
  }
  function resize() {
    const dpr = Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(2100000 / (card.clientWidth * card.clientHeight)),
    )
    w = canvas.width = Math.round(card.clientWidth * dpr)
    h = canvas.height = Math.round(card.clientHeight * dpr)
    phone = w / h <= 0.6
    compact = !phone && (w <= h || (card.clientWidth <= 1000 && card.clientHeight > 600))
    update()
  }
  new ResizeObserver(resize).observe(card)
  resize()
  function change(a = 0, z = 1, v = 0) {
    angle += a
    zoom = Math.min(2.16, Math.max(1, zoom * z))
    shift = Math.min(0.13, Math.max(-0.13, shift + v))
    idle = 0
    interact()
    update()
  }
  function reset() {
    angle = 0
    zoom = 1
    idle = 0
    t = 0
    shift = 0
    update()
  }
  function separation() {
    let [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    interact()
  }
  canvas.onpointermove = (e) => {
    const old = pointers.get(e.pointerId)
    if (!old) return
    let two = pointers.size === 2,
      d = two ? separation() : 1
    pointers.set(e.pointerId, e)
    if (two) change(0, separation() / d)
    else
      change(
        ((old.x - e.x) * 9) / Math.min(card.clientWidth, card.clientHeight),
        1,
        (e.y - old.y) / card.clientHeight,
      )
  }
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      (e) => pointers.delete(e.pointerId)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      change(0, Math.exp(-e.deltaY * 0.001))
    },
    { passive: false },
  )
  document.querySelector('#reset').onclick = reset
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const cmd = {
      ArrowRight: [1],
      ArrowLeft: [-1],
      ArrowUp: [0, 1.08],
      ArrowDown: [0, 0.92],
      '+': [0, 1.12],
      '=': [0, 1.12],
      '-': [0, 0.88],
    }[e.key]
    if (cmd) {
      e.preventDefault()
      change(...cmd)
    }
    if (e.key === 'Home') reset()
    if (e.key === 'Escape') {
      card.classList.remove('expanded')
      document.querySelector('#full').setAttribute('aria-pressed', false)
    }
  })
  function draw(now) {
    requestAnimationFrame(draw)
    if (!image || (!dirty && (isPaused() || now - last < 40))) return
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    dirty = false
    if (!isPaused()) {
      t += dt
      if (!pointers.size) idle += dt
    }
    const drift = idle > 5.5 ? 0.012 * (1 - Math.cos((idle - 5.5) * 0.27)) : 0
    const height = h * (compact ? 0.868 : 1) * zoom * (1 + drift),
      width = (height * image.width) / image.height
    let x = (w - width) / 2,
      y = (h - height) * 0.611 + shift * h
    y = height < h ? (h - height) * 0.29 : Math.min(0, Math.max(h - height, y))
    ctx.fillStyle = '#04102a'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(image, x, y, width, height)
    if (height < h) {
      ctx.drawImage(image, 0, 0, image.width, 1, x, 0, width, y + 1)
      ctx.drawImage(
        image,
        0,
        image.height - 1,
        image.width,
        1,
        x,
        y + height - 1,
        width,
        h - height - y + 1,
      )
    }
    if (width < w) {
      ctx.drawImage(image, 0, 0, 1, image.height, 0, y, x + 1, height)
      ctx.drawImage(image, image.width - 1, 0, 1, image.height, x + width - 1, y, x + 1, height)
    }
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 1; i <= 90; i++) {
      let u = x + width * ((Math.sin(i * 436.31) + 1) / 2),
        v = y + height * (0.16 + 0.159 * Math.sin(i * 66))
      let a = (1 + Math.sin(t * ((i % 3) + 1) * 0.67 + i)) * 0.32
      ctx.fillStyle = 'rgba(212,220,255,' + a + ')'
      ctx.beginPath()
      ctx.arc(u, v, height * 0.00097, 0, 6.284)
      ctx.fill()
    }
    if (Math.round(angle) % 36 === 0) {
      let b = y + height * (phone ? 0.265 : 0.257),
        g = ctx.createRadialGradient(w / 2, b, 0, w / 2, b, height * 0.068)
      g.addColorStop(0, 'rgba(255,183,52,' + (0.22 + 0.14 * Math.sin(t * 1.37)) + ')')
      g.addColorStop(1, 'rgba(255,178,63,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
    ctx.globalCompositeOperation = 'source-over'
  }
  requestAnimationFrame(draw)
}
