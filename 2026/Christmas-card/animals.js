import {
  T,
  group,
  oval,
  loft,
  shade,
  link,
  tube,
  mat,
  animate,
  sin,
  cos,
  pi,
  tau,
  abs,
  max,
  r,
  pick,
} from './studio.js'
const hoof = 0x352629,
  eye = mat(0x140e10, 'eye'),
  wool = 0xffebc7
export function animal(root, kind, x, z, angle, scale, rest = false) {
  const ox = kind == 'ox',
    donkey = kind == 'donkey',
    sheep = !ox && !donkey
  let hide = ox ? 0x995035 : donkey ? 0x877f80 : wool,
    skin = sheep ? 0xeac9a4 : hide,
    light = ox ? 0xd99e73 : donkey ? 0xd4caba : 0xe1b590
  let p = group(root, x, 0, z)
  p.rotation.y = angle
  p.scale.setScalar(scale)
  let phase = r(0, 7),
    bh = rest ? 0.36 : sheep ? 0.845 : 1.02,
    bw = sheep ? 0.404 : ox ? 0.478 : 0.37,
    bd = sheep ? 0.669 : 0.824
  let body = group(p, 0, bh, 0)
  shade(p, 0, 0, 1.67, 2.62, 0.92)
  animate(body, (t) => (body.scale.y = 1 + 0.015 * sin(t * 1.68 + phase)))
  oval(body, hide, 0, 0, 0, bw, sheep ? 0.404 : 0.463, bd)
  if (!sheep) {
    oval(body, hide, 0, 0.019, -0.462, bw, 0.467, 0.459)
    oval(body, hide, 0, 0.021, 0.452, bw * 0.948, 0.472, 0.449)
    tube(
      p,
      hide,
      [
        [0, bh + 0.19, -0.68],
        [0.047, bh + 0.02, -0.952],
        [0.06, bh - 0.389, -0.923],
        [0.143, bh - 0.603, -0.896],
      ],
      0.046,
    )
    oval(p, hoof, 0.142, bh - 0.621, -0.897, 0.068, 0.16, 0.062)
  }
  function fleece(at, w, h, d, count) {
    for (let i = 0; i < count; i++) {
      let a = r(0, tau),
        b = Math.acos(r(-1, 1)),
        s = r(0.07, 0.128)
      oval(
        at,
        pick([wool, 0xf1dec0, 0xffefd5]),
        w * sin(a) * sin(b),
        h * cos(b),
        d * cos(a) * sin(b),
        s,
        s,
        s,
        true,
      )
    }
  }
  if (sheep) fleece(body, 0.353, 0.343, 0.592, 215)
  for (let s of [-1, 1])
    for (let f of [-1, 1]) {
      let a = s * (bw * 0.62),
        b = f * (bd * 0.685) + s * 0.043
      if (rest) {
        oval(p, skin, a, 0.121, b, 0.132, 0.107, 0.272)
        oval(p, hoof, a, 0.095, b + 0.237, 0.081, 0.078, 0.089)
        continue
      }
      let k = f < 0 ? -0.12 : 0.047
      loft(
        p,
        skin,
        [
          [0.095, 0.061, 0.063, a, b],
          [0.185, 0.056, 0.058, a, b - 0.039],
          [0.382, 0.067, 0.069, a, b + k],
          [0.467, 0.075, 0.073, a, b + k],
          [0.703, 0.108, 0.133, a * 0.95, b],
          [bh, 0.142, 0.197, a * 0.83, b],
        ],
        null,
        14,
      )
      oval(p, hoof, a, 0.075, b + 0.012, 0.083, 0.079, 0.113)
      if (!sheep) oval(p, hide, a * 0.85, bh - 0.095, b, 0.163, 0.336, 0.195)
      shade(p, a, b, 0.39, 0.52)
    }
  const lift = sheep ? 0.243 : donkey ? 0.519 : 0.277
  loft(
    p,
    hide,
    [
      [bh - 0.29, 0.19, 0.193, 0, bd * 0.56],
      [bh - 0.072, 0.323, 0.325, 0, bd * 0.638],
      [bh + 0.19, 0.294, 0.284, 0, bd * 0.758],
      [bh + lift + 0.078, 0.209, 0.222, 0, bd],
      [bh + lift + 0.198, 0.154, 0.126, 0, bd],
    ],
    null,
    24,
  )
  if (donkey)
    for (let i = 0; i < 15; i++)
      oval(p, hoof, 0, bh + 0.282 + i * 0.028, 0.39 + i * 0.022, 0.042, 0.107, 0.075, true)
  let h = group(p, 0, bh + lift + 0.085, bd + 0.084)
  let yaw = Math.sign(angle) * (sheep ? 0.38 : 0.63)
  animate(h, (t) => {
    h.rotation.order = 'YXZ'
    h.rotation.x = (sheep ? 0.12 : ox ? 0.337 : 0.25) + 0.04 * sin(t * 0.89 + phase)
    h.rotation.y = yaw + 0.055 * sin(0.69 * t + phase)
    h.rotation.z = 0.057 * sin(t * 0.54 + phase)
  })
  if (sheep) h.scale.setScalar(0.81)
  if (ox) h.scale.setScalar(1.18)
  oval(h, skin, 0, 0.018, 0, 0.235, 0.246, 0.213)
  loft(
    h,
    skin,
    [
      [-0.296, 0.088, 0.093, 0, 0.201],
      [-0.232, 0.154, 0.144, 0, 0.178],
      [-0.06, 0.183, 0.191, 0, 0.088],
      [0.081, 0.223, 0.185, 0, 0.029],
      [0.191, 0.17, 0.139, 0, 0.011],
      [0.212, 0.06, 0.063],
    ],
    null,
    26,
  )
  let nose = sheep ? 0.129 : ox ? 0.196 : 0.168
  oval(h, light, 0, -0.217, 0.255, nose, 0.122, 0.124)
  oval(h, ox ? 0x4c3028 : sheep ? 0xb17b69 : 0x504344, 0, -0.213, 0.334, nose * 0.786, 0.064, 0.058)
  tube(
    h,
    hoof,
    [
      [-0.076, -0.282, 0.334],
      [0, -0.298, 0.352],
      [0.076, -0.282, 0.334],
    ],
    0.006,
  )
  if (sheep) {
    let cap = group(h, 0, 0.179, 0.026)
    cap.scale.setScalar(0.64)
    fleece(cap, 0.31, 0.157, 0.293, 45)
  }
  if (ox) oval(h, 0xefc397, 0, 0.21, 0.068, 0.166, 0.074, 0.129)
  for (let s of [-1, 1]) {
    oval(h, hoof, s * nose * 0.42, -0.21, 0.381, 0.017, 0.015, 0.012)
    let e = group(h, s * 0.17, 0.025, 0.14)
    e.rotation.y = s * 0.731
    oval(e, ox ? 0x643621 : donkey ? 0xbfb3a4 : 0xc59269, 0, 0, 0, 0.059, 0.043, 0.018)
    oval(e, eye, 0, 0, 0.012, 0.034, 0.031, 0.021)
    oval(e, 0xffebc5, -0.009, 0.008, 0.032, 0.007)
    animate(e, (t) => {
      let b = (t + phase) % 5.8
      e.scale.y = b < 0.21 ? 1 - 0.96 * sin((pi * b) / 0.21) : 1
    })
    let ear = group(h, s * 0.156, 0.146, -0.046)
    let len = donkey ? 0.425 : ox ? 0.219 : 0.232
    loft(
      ear,
      skin,
      [
        [0, 0.045, 0.029],
        [len * 0.36, 0.076, 0.044],
        [len * 0.699, 0.064, 0.031],
        [len, 0.003, 0.003],
      ],
      null,
      14,
    )
    oval(ear, donkey ? 0x50393c : 0xbf8378, 0, len * 0.502, 0.031, 0.045, len * 0.358, 0.015)
    animate(ear, (t) => {
      ear.rotation.z =
        -s * ((donkey ? 0.39 : 1.69) + 0.22 * max(0, sin(t * 1.113 + phase + s)) ** 16 * sin(11 * t))
      ear.rotation.x = -0.128
    })
    if (ox) {
      let pts = [
        [s * 0.135, 0.168, 0],
        [s * 0.308, 0.209, -0.044],
        [s * 0.411, 0.285, -0.042],
        [s * 0.459, 0.402, 0.014],
      ]
      for (let i = 0; i < 3; i++)
        link(h, 0xe8c48c, pts[i], pts[i + 1], 0.082 - 0.027 * i, 0.055 - 0.027 * i)
    }
  }
}
export function herd(p) {
  // Keep the hindquarters inside the side rails while the heads turn toward the manger.
  animal(p, 'donkey', -1.96, -0.14, 0.38, 0.799)
  animal(p, 'ox', 1.93, -0.22, -0.24, 0.85)
  animal(p, 'sheep', -2.054, 1.52, 1.02, 0.64)
  animal(p, 'sheep', 2.157, 1.418, -0.87, 0.687)
  animal(p, 'sheep', 1.082, 1.988, -1.04, 0.55, true)
  animal(p, 'sheep', -2.982, 1.72, 0.61, 0.493, true)
}
