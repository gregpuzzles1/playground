import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'
export { T }
export const scene = new T.Scene(),
  V = (...a) => new T.Vector3(...a),
  white = 0xffffff,
  pi = Math.PI,
  tau = pi * 2,
  { sin, cos, pow, abs, max, min } = Math
let seed = 241225
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  r = (a, b) => a + rand() * (b - a),
  pick = (a) => a[Math.floor(rand() * a.length)]
export const motion = []
export function put(p, m, x = 0, y = 0, z = 0) {
  p.add(m)
  m.position.set(x, y, z)
  return m
}
export const group = (p, x, y, z) => put(p, new T.Group(), x, y, z)
export function animate(o, fn) {
  o.userData.live = true
  motion.push(fn)
  return o
}
export function tex(w, h, fn) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
const grain = tex(256, 512, (c, w, h) => {
  c.fillStyle = '#e4d8c6'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 2300; i++) {
    let x = r(-8, w),
      y = r(-220, h),
      a = r(30, 280),
      v = r(-5, 5)
    c.strokeStyle = pick(['#29140936', '#75441e53', '#fff8e750', '#30140921'])
    c.lineWidth = r(0.2, 3)
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x + v, y + a * 0.2, x - v, y + a * 0.8, x, y + a)
    c.stroke()
  }
  for (let i = 0; i < 42; i++) {
    let x = r(0, w),
      y = r(0, h)
    c.fillStyle = '#31140466'
    c.beginPath()
    c.ellipse(x, y, r(0.5, 2), r(2, 24), 0.03, 0, tau)
    c.fill()
  }
})
const weave = tex(128, 128, (c, w, h) => {
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++) {
      let l = r(78, 98) + 5 * ((i + j) % 2)
      c.fillStyle = 'hsl(40,14%,' + l + '%)'
      c.fillRect(i, j, 1, 1)
    }
})
weave.repeat.set(3, 4)
const materials = new Map()
export function mat(color, type = 'plain') {
  if (color?.isMaterial) return color
  let k = type + color
  if (!materials.has(k)) {
    let m = new T.MeshStandardMaterial({ color, roughness: 0.84, side: T.DoubleSide })
    if (type == 'wood' || type == 'cloth') {
      m.map = m.bumpMap = type == 'wood' ? grain : weave
      m.bumpScale = type == 'wood' ? 0.035 : 0.002
    }
    if (type == 'gold') {
      m.metalness = 0.55
      m.roughness = 0.36
    }
    if (type == 'eye') {
      m.roughness = 0.23
    }
    m.name = type
    materials.set(k, m)
  }
  return materials.get(k)
}
export const basic = (color, props = {}) => new T.MeshBasicMaterial({ color, ...props }),
  wood = (c) => mat(c, 'wood'),
  cloth = (c) => mat(c, 'cloth'),
  gold = mat(0xe7b257, 'gold')
export function mesh(p, g, m, x, y, z) {
  let o = put(p, new T.Mesh(g, mat(m)), x, y, z)
  o.castShadow = o.receiveShadow = o.material.isMeshStandardMaterial === true
  return o
}
const sphere = new T.SphereGeometry(1, 20, 14),
  small = new T.SphereGeometry(1, 10, 7),
  cube = new T.BoxGeometry()
export function oval(p, m, x, y, z, a, b = a, c = a, low = false) {
  let o = mesh(p, low ? small : sphere, m, x, y, z)
  o.scale.set(a, b, c)
  return o
}
export function box(p, m, x, y, z, w, h, d, round = 0) {
  let o = mesh(p, round ? new RoundedBoxGeometry(w, h, d, 1, round) : cube, m, x, y, z)
  if (!round) o.scale.set(w, h, d)
  return o
}
export function link(p, m, a, b, s, t = s, n = 10) {
  let A = V(...a),
    B = V(...b),
    d = B.clone().sub(A),
    o = mesh(p, new T.CylinderGeometry(t, s, d.length(), n), m, ...A.lerp(B, 0.5).toArray())
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
  return o
}
export function beam(p, m, a, b, w, d = w) {
  let A = V(...a),
    B = V(...b),
    v = B.clone().sub(A),
    o = box(p, m, ...A.lerp(B, 0.5).toArray(), w, v.length(), d, 0.014)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  return o
}
export function tube(p, m, points, rad, n = 6, steps = 0) {
  const path = new T.CatmullRomCurve3(points.map((a) => V(...a)))
  return mesh(p, new T.TubeGeometry(path, steps || points.length * 3, rad, n, false), m)
}
export function surface(p, m, n, l, fn) {
  let pos = [],
    uv = [],
    ix = []
  for (let j = 0; j <= l; j++)
    for (let i = 0; i <= n; i++) {
      let u = i / n,
        v = j / l,
        k = j * (n + 1) + i
      pos.push(...fn(u, v, i, j))
      uv.push(u, v)
      if (i < n && j < l) ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
    }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return mesh(p, g, m)
}
// A series of cross sections describes the silhouette. Displace the surface to sculpt the folds.
export function loft(p, m, rows, warp = null, n = 36, s = 3) {
  const cols = Array.from({ length: 5 }, (_, i) => rows.map((a) => a[i] ?? 0))
  function sample(c, t) {
    let i = Math.min(c.length - 2, Math.floor(t)),
      f = t - i,
      a = c[Math.max(0, i - 1)],
      b = c[i],
      d = c[i + 1],
      e = c[Math.min(i + 2, c.length - 1)]
    return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)))
  }
  return surface(p, m, n, (rows.length - 1) * s, (u, v) => {
    let [y, w, d, x, z] = cols.map((c) => sample(c, v * (rows.length - 1))),
      a = tau * (u - 0.5)
    x += w * sin(a)
    z += d * cos(a)
    return warp ? warp(x, y, z, a, v) : [x, y, z]
  })
}
export function glowTex(stops) {
  return tex(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [f, s] of stops) g.addColorStop(f, 'rgba(255,255,255,' + s + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
const bloom = glowTex([
  [0, 1],
  [0.08, 0.77],
  [0.25, 0.26],
  [0.5, 0.075],
  [1, 0],
])
export function glow(p, x, y, z, size, color, opacity = 1) {
  let o = put(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: bloom,
        fog: false,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      }),
    ),
    x,
    y,
    z,
  )
  o.scale.setScalar(size)
  return o
}
const ao = glowTex([
  [0, 1],
  [0.48, 0.7],
  [0.82, 0.2],
  [1, 0],
])
export function shade(p, x, z, w, d, opacity = 0.85, y = 0.009) {
  let o = mesh(
    p,
    new T.PlaneGeometry(w, d),
    basic(0x140b10, { map: ao, transparent: true, opacity, depthWrite: false }),
    x,
    y,
    z,
  )
  o.rotation.x = -pi / 2
  return o
}
// Batch static geometry, retaining pivots for each animated part.
export function batch(root) {
  root.updateMatrixWorld(true)
  const sets = new Map(),
    old = [],
    inv = root.matrixWorld.clone().invert()
  function visit(obj) {
    if (obj.userData.live) {
      if (obj.isGroup) batch(obj)
      return
    }
    if (
      obj.isMesh &&
      (obj.material.isMeshStandardMaterial || obj.material.name === 'window') &&
      obj.material.name
    ) {
      const m = obj.material,
        k = m.name
      let g = obj.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld))
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      let a = new Float32Array(3 * g.attributes.position.count)
      for (let i = 0; i < a.length; i += 3) m.color.toArray(a, i)
      g.setAttribute('color', new T.BufferAttribute(a, 3))
      if (!sets.has(k)) sets.set(k, [m, []])
      sets.get(k)[1].push(g)
      old.push(obj)
    } else obj.children.forEach(visit)
  }
  root.children.forEach(visit)
  old.forEach((o) => o.removeFromParent())
  for (let [m, gs] of sets.values()) {
    let mix = m.clone()
    mix.vertexColors = true
    mix.color.set(white)
    mesh(root, mergeGeometries(gs), mix)
  }
}
