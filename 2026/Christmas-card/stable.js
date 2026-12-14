import {
  T,
  group,
  oval,
  loft,
  surface,
  mesh,
  box,
  shade,
  link,
  beam,
  tube,
  mat,
  wood,
  gold,
  basic,
  animate,
  sin,
  cos,
  pi,
  tau,
  abs,
  max,
  r,
  pick,
  glow,
  put,
  V,
} from './studio.js'
import { child } from './family.js'
const oak = () => wood(pick([0x996036, 0xb6804c, 0x885030, 0x925731, 0x6e3f27])),
  hay = [0xffcc65, 0xe3a343, 0xba7730, 0xffdd89, 0xa36734]
export function blades(p, stems) {
  let pos = [],
    cl = []
  for (let [a, b, w, col] of stems) {
    let c = new T.Color(col),
      v = V(...b)
        .sub(V(...a))
        .normalize(),
      right = V(r(-1, 1), r(-1, 1), r(-1, 1)).cross(v).normalize().multiplyScalar(w)
    pos.push(
      ...V(...a)
        .sub(right)
        .toArray(),
      ...V(...a)
        .add(right)
        .toArray(),
      ...b,
    )
    cl.push(...c.clone().multiplyScalar(0.6).toArray(), ...c.toArray(), ...c.toArray())
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(cl, 3))
  g.computeVertexNormals()
  return mesh(
    p,
    g,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.94 }),
  )
}
function lantern(p, x, y, z, s, hang) {
  let a = group(p, x, y, z)
  a.scale.setScalar(s)
  let metal = mat(0x58301a, 'gold')
  loft(
    a,
    metal,
    [
      [0, 0.158, 0.158],
      [0.035, 0.167, 0.167],
      [0.06, 0.156, 0.156],
      [0.099, 0.12, 0.12],
    ],
    null,
    12,
  )
  loft(
    a,
    basic(0xffd477),
    [
      [0.095, 0.11, 0.11],
      [0.196, 0.136, 0.136],
      [0.32, 0.095, 0.095],
    ],
    null,
    12,
  )
  loft(
    a,
    metal,
    [
      [0.31, 0.153, 0.153],
      [0.343, 0.148, 0.148],
      [0.381, 0.099, 0.099],
      [0.44, 0.063, 0.063],
      [0.452, 0.025, 0.025],
    ],
    null,
    12,
  )
  for (let i = 0; i < 6; i++) {
    let b = (i * pi) / 3
    link(a, metal, [0.15 * sin(b), 0.069, 0.15 * cos(b)], [0.123 * sin(b), 0.334, 0.123 * cos(b)], 0.012)
  }
  tube(
    a,
    metal,
    [
      [-0.069, 0.41, 0],
      [-0.071, 0.545, 0],
      [0, 0.601, 0],
      [0.071, 0.545, 0],
      [0.069, 0.41, 0],
    ],
    0.012,
  )
  if (hang) link(a, metal, [0, 0.585, 0], [0, 1.23, 0], 0.011)
  let fire = oval(a, basic(0xfff6b8), 0, 0.21, 0.118, 0.043, 0.094, 0.023)
  let bloom = glow(a, 0, 0.215, 0.166, 1.74, 0xff8416, 0.71)
  let light = put(a, new T.PointLight(0xff9c32, 1.34, 2.96, 1.74), 0, 0.224, 0.207)
  animate(fire, (t) => {
    let flick = sin(t * 8 + x) * 0.05 + sin(t * 15 + y) * 0.037 + sin(3 * t + x) * 0.088
    fire.scale.y = 0.1 + flick * 0.16
    bloom.material.opacity = 0.8 + flick
    light.intensity = s * 1.13 * (1 + flick)
  })
}
function pot(p, x, z, s, c) {
  let a = group(p, x, 0, z)
  a.scale.setScalar(s)
  shade(a, 0, 0, 0.94, 0.82)
  loft(a, c, [
    [0, 0.154, 0.154],
    [0.112, 0.228, 0.228],
    [0.32, 0.277, 0.277],
    [0.473, 0.232, 0.232],
    [0.577, 0.128, 0.128],
    [0.647, 0.119, 0.119],
    [0.672, 0.143, 0.143],
    [0.7, 0.151, 0.151],
    [0.709, 0.097, 0.097],
    [0.599, 0.087, 0.087],
  ])
  for (let j = 0; j < 2; j++)
    link(
      a,
      0xe2a36e,
      [0, 0.386 + j * 0.04, 0],
      [0, 0.4 + j * 0.04, 0],
      0.274 - j * 0.01,
      0.27 - j * 0.01,
      32,
    )
  oval(a, 0x2a1715, 0, 0.61, 0, 0.1, 0.02, 0.1)
  for (let s of [-1, 1])
    tube(
      a,
      c,
      [
        [s * 0.119, 0.614, 0],
        [s * 0.228, 0.61, 0],
        [s * 0.293, 0.534, 0],
        [s * 0.248, 0.413, 0],
      ],
      0.03,
    )
}
export function stable(root) {
  let p = group(root),
    straw = []
  // Weathered timber frame
  for (let s of [-1, 1]) {
    let x = 2.58 * s
    for (let z of [-1.94, 0.89]) {
      beam(p, oak(), [x, 0, z], [x + 0.028 * s, 2.21, z], 0.208, 0.247)
      beam(p, oak(), [x, 1.51, z], [x - 0.874 * s, 2.486, z], 0.147, 0.188)
      for (let k = 0; k < 5; k++) box(p, 0x825334, x, 1.53 + 0.026 * k, z, 0.23, 0.024, 0.266, 0.011)
      for (let j of [0.26, 1.79, 2.03]) oval(p, 0x44291e, x, j, z + 0.127, 0.027, 0.026, 0.018)
      shade(p, x, z, 0.725, 0.73)
    }
    for (let f of [-1, 1])
      beam(p, oak(), [x, 1.424, -0.54 + 1.352 * f], [x, 2.21, -0.54 + 0.584 * f], 0.133, 0.143)
    beam(p, oak(), [x, 2.04, -2.314], [x, 2.04, 1.22], 0.21, 0.197)
    for (let y of [0.28, 0.77, 1.18]) beam(p, oak(), [x, y, -1.938], [x, y, 0.819], 0.12, 0.1)
    for (let z of [-2.127, -1.05, -0.089, 1.034]) {
      beam(p, oak(), [0, 3.126, z], [3.034 * s, 1.96, z], 0.194, 0.17)
      if (z > 0) beam(p, oak(), [0, 3.003, z], [3.119 * s, 1.842, z], 0.067, 0.184)
    }
    for (let j = 0; j < 16; j++) {
      let z = -2.201 + j * 0.227
      beam(p, oak(), [0, 3.196, z], [s * 3.112, 2.01, z], 0.11, 0.23)
    }
    for (let i = 0; i < 2300; i++) {
      let z = r(-2.32, 1.347),
        a = r(-0.16, 2.974),
        d = r(0.27, 0.79),
        h = r(0.022, 0.162)
      let b = Math.min(a + d, r(3.07, 3.31))
      straw.push([
        [a * s, 3.25 - a * 0.384 + h, z],
        [b * s, 3.26 - b * 0.384 + h - r(0.026, 0.089), z + r(-0.066, 0.066)],
        r(0.009, 0.04),
        pick(hay),
      ])
    }
    for (let i = 0; i < 670; i++) {
      let a = r(0.012, 3.163),
        z = r(1.201, 1.439)
      straw.push([
        [a * s, 3.38 - a * 0.384, z - 0.18],
        [(a + r(-0.053, 0.129)) * s, 3.162 - a * 0.384 + r(-0.126, 0.098), z],
        r(0.005, 0.022),
        pick(hay),
      ])
    }
    beam(p, oak(), [0.006, 3.113, 1.23], [s * 3.18, 1.9, 1.23], 0.132, 0.154)
    for (let x = 0.16; x < 2.95; x += 0.483)
      oval(p, 0x41271a, x * s, 3.113 - x * 0.384, 1.311, 0.027, 0.027, 0.021)
    lantern(p, s * 2.272, 1.292, 1.105, 0.781, true)
  }
  beam(p, oak(), [0, 3.113, -2.393], [0, 3.113, 1.475], 0.183, 0.211)
  beam(p, oak(), [-2.7, 2.063, -2.046], [2.7, 2.063, -2.046], 0.216, 0.172)
  for (let i = 0; i < 23; i++) {
    let x = -2.505 + i * 0.228,
      h = r(1.15, 1.56)
    beam(p, oak(), [x, 0, -2.019], [x + r(-0.026, 0.026), h, -2.019], r(0.18, 0.227), 0.109)
  }
  beam(p, oak(), [-2.56, 1.12, -1.93], [2.56, 1.12, -1.93], 0.121, 0.127)
  for (let i = 0; i < 1800; i++) {
    let a = r(0, tau),
      d = 3.635 * Math.sqrt(r(0, 1)),
      x = cos(a) * d,
      z = sin(a) * d * 0.76 + 0.46
    straw.push([
      [x, 0.014, z],
      [x + r(-0.376, 0.376), r(0.013, 0.066), z + r(-0.25, 0.25)],
      r(0.003, 0.013),
      pick(hay),
    ])
  }
  for (let s of [-1, 1]) {
    let x = s * 0.374
    for (let f of [-1, 1]) {
      beam(p, oak(), [x, 0.014, 1.2 + f * 0.306], [x, 0.582, 1.2 - f * 0.287], 0.092, 0.071)
      box(p, oak(), 0, 0.39 + f * 0.069, 1.2 + 0.227 * f, 1.152, 0.16, 0.049, 0.012).rotation.x =
        0.418 * f
    }
    box(p, oak(), x, 0.451, 1.2, 0.056, 0.237, 0.457, 0.01)
  }
  beam(p, oak(), [-0.463, 0.246, 1.19], [0.466, 0.246, 1.19], 0.076, 0.085)
  box(p, oak(), 0, 0.338, 1.2, 1.066, 0.058, 0.443)
  shade(p, 0, 1.2, 1.95, 1.09)
  oval(p, 0xe6a344, 0, 0.517, 1.2, 0.569, 0.104, 0.285)
  for (let j = 0; j < 470; j++) {
    let x = r(-0.525, 0.525),
      z = r(-0.224, 0.224),
      y = r(0.465, 0.591)
    straw.push([
      [x, y, 1.2 + z],
      [x * 1.14 + r(-0.116, 0.116), y + r(-0.051, 0.147), 1.2 + z * 1.32 + r(-0.081, 0.081)],
      r(0.004, 0.016),
      pick(hay),
    ])
  }
  blades(p, straw)
  child(p)
  pot(p, -2.968, 1.014, 0.926, 0xac5332)
  pot(p, -3.359, 1.22, 0.68, 0xcc794e)
  pot(p, 3.14, 1.069, 1.123, 0xb36337)
  pot(p, 2.817, 1.374, 0.584, 0x935036)
  lantern(p, -1.043, 0, 1.992, 0.701, false)
  shade(p, -1.043, 1.992, 0.57, 0.58)
}
