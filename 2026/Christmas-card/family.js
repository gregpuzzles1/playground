import {
  T,
  group,
  oval,
  loft,
  surface,
  shade,
  link,
  tube,
  mat,
  cloth,
  wood,
  gold,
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
} from './studio.js'
const ivory = cloth(0xffedc6),
  blue = cloth(0x417fbe),
  deepBlue = cloth(0x285995),
  hair = 0x40211a,
  dark = 0x251312,
  thread = 0xe5bb75
function folds(x, y, z, a, v) {
  let f =
    (0.075 * sin(12 * a + y * 1.8) + 0.035 * sin(21 * a - 2.3 * y) + 0.042 * cos(7 * a - y)) *
    (1 - 0.58 * v)
  return [x * (1 + f), y + 0.009 * cos(7 * a) * (1 - v), z * (1 + f)]
}
function face(p, man, baby = false) {
  const skin = baby ? 0xffbf8a : man ? 0xbf774c : 0xeea57b
  loft(
    p,
    skin,
    [
      [-0.203, 0.008, 0.016, 0, 0.08],
      [-0.19, 0.065, 0.076, 0, 0.067],
      [-0.145, 0.115, 0.116, 0, 0.039],
      [-0.073, 0.153, 0.149, 0, 0.013],
      [0.01, 0.163, 0.166],
      [0.1, 0.159, 0.152, 0, -0.009],
      [0.17, 0.112, 0.107, 0, -0.01],
      [0.204, 0, 0],
    ],
    (x, y, z, a) => {
      const bump = (u, v, w, h) => Math.exp(-(((abs(x) - u) / w) ** 2 + ((y - v) / h) ** 2))
      return [
        x,
        y,
        z +
          max(0, cos(a)) *
            (0.014 * bump(0.086, -0.064, 0.05, 0.039) -
              0.012 * bump(0.064, 0.001, 0.038, 0.022) +
              0.012 * bump(0.054, 0.034, 0.057, 0.02) +
              0.01 * bump(0, -0.113, 0.064, 0.04)),
      ]
    },
    54,
    6,
  )
  for (let s of [-1, 1]) {
    oval(p, skin, s * 0.154, -0.036, -0.004, 0.027, 0.048, 0.023)
    let eye = group(p, s * 0.066, -0.018, 0.145)
    eye.rotation.y = s * 0.405
    if (!baby) {
      oval(eye, 0xe5bd99, 0, 0, 0, 0.038, 0.011, 0.008)
      oval(eye, mat(0x361b10, 'eye'), -0.004 * s, -0.003, 0.006, 0.012, 0.01, 0.006)
      tube(
        p,
        hair,
        [
          [s * 0.024, 0.024, 0.169],
          [s * 0.062, 0.034, 0.16],
          [s * 0.099, 0.031, 0.136],
          [s * 0.116, 0.02, 0.115],
        ],
        man ? 0.009 : 0.005,
      )
      animate(eye, (t) => {
        let f = (t + (man ? 1 : 4)) % 6.7
        eye.scale.y = f < 0.28 ? 1 - 0.94 * sin((pi * f) / 0.28) : 1
      })
    }
    tube(
      eye,
      dark,
      [
        [-0.035, 0, 0],
        [-0.016, -0.005, 0.01],
        [0.012, -0.006, 0.011],
        [0.036, 0.001, 0],
      ],
      0.0038,
    )
  }
  loft(
    p,
    skin,
    [
      [-0.086, 0.007, 0.006, 0, 0.164],
      [-0.075, 0.029, 0.019, 0, 0.172],
      [-0.061, 0.023, 0.025, 0, 0.176],
      [-0.035, 0.016, 0.018, 0, 0.167],
      [0.037, 0.012, 0.007, 0, 0.16],
    ],
    null,
    18,
  )
  for (let s of [-1, 1]) oval(p, 0x9b513c, s * 0.016, -0.079, 0.185, 0.007, 0.003, 0.003)
  tube(
    p,
    0xae5244,
    [
      [-0.046, -0.109, 0.157],
      [-0.022, -0.115, 0.166],
      [0, -0.114, 0.169],
      [0.025, -0.115, 0.165],
      [0.046, -0.108, 0.157],
    ],
    0.005,
  )
  oval(p, 0xce7662, 0, -0.121, 0.163, 0.029, 0.006, 0.006)
  if (baby) {
    for (let i = 0; i < 12; i++) {
      let a = (i - 5.5) * 0.22
      oval(
        p,
        0x78401e,
        0.117 * sin(a),
        0.138 + 0.021 * cos(a) + 0.009 * sin(i * 1.6),
        0.102 * cos(a),
        0.03,
        0.027,
        0.025,
        true,
      )
    }
    return
  }
  oval(p, hair, 0, 0.065, -0.048, 0.181, 0.163, 0.174)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      let a = i * 0.009
      tube(
        p,
        i % 3 == 0 ? 0x593024 : hair,
        [
          [s * 0.005, 0.164 + a * 0.45, 0.093],
          [s * 0.049, 0.121 + a, 0.146 - a * 0.6],
          [s * 0.129, 0.09 + a * 0.75, 0.11 - a * 0.64],
          [s * 0.159, 0.026, 0.064 - a],
          [s * 0.154, -0.073, 0.028 - a],
        ],
        0.015,
      )
    }
    if (man) {
      for (let i = 0; i < 11; i++) {
        let u = i / 10,
          x = 0.013 + 0.128 * u
        tube(
          p,
          pick([hair, 0x52291a, 0x36201a]),
          [
            [s * 0.155, 0.017, 0.03],
            [s * (0.134 + 0.02 * u), -0.097, 0.077 - 0.034 * u],
            [s * x, -0.157 + 0.061 * u, 0.151 - 0.042 * u * u],
            [s * x * 0.79, -0.246 + 0.097 * u * u, 0.109 - 0.044 * u],
          ],
          0.022,
          6,
        )
      }
      tube(
        p,
        hair,
        [
          [0, -0.092, 0.17],
          [s * 0.035, -0.098, 0.175],
          [s * 0.065, -0.117, 0.16],
          [s * 0.078, -0.145, 0.139],
        ],
        0.016,
      )
    }
  }
  if (man) oval(p, hair, 0, -0.192, 0.088, 0.113, 0.073, 0.071)
}
function hood(p, man) {
  const fabric = man ? cloth(0xba8551) : blue
  // Front edge of the mantle runs from the shoulder over the brow.
  function veil(u, v) {
    let a = (u - 0.5) * pi * 1.04,
      side = sin(a),
      t = abs(a) / 1.63,
      d = Math.pow(t, 4),
      wave = 0.012 * sin(15 * a + 3 * v)
    let W = 0.231 + 0.068 * d + 0.038 * v + wave - 0.152 * v ** 5
    return [
      side * W,
      (0.306 * cos(a) - d * 0.51) * (1 - v * 0.27) - 0.081 * v * v - 0.21 * v ** 5 + wave,
      0.181 + 0.075 * d - 0.55 * v + 0.022 * sin(pi * v) - 0.04 * d * v + wave,
    ]
  }
  surface(p, fabric, 52, 18, veil)
  for (let v of [0, 0.04])
    tube(
      p,
      v ? thread : man ? 0x966332 : 0x94c6e3,
      Array.from({ length: 41 }, (_, i) => veil(i / 40, v)),
      v ? 0.004 : 0.012,
    )
  if (man) {
    oval(p, cloth(0xad7446), 0, 0.161, -0.019, 0.227, 0.128, 0.212)
    for (let j = 0; j < 2; j++)
      tube(
        p,
        cloth(0x593524),
        Array.from({ length: 33 }, (_, i) => [
          0.227 * sin((i * pi) / 16),
          0.133 + j * 0.023 + 0.007 * sin((i * pi) / 16),
          0.217 * cos((i * pi) / 16) - 0.004,
        ]),
        0.014,
      )
  }
}
function hand(p, skin, origin, end, grip = false) {
  let h = group(p, ...origin),
    d = new T.Vector3(...end).sub(h.position)
  h.scale.y = d.length() / 0.18
  h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  oval(h, skin, 0, 0.056, 0, 0.054, 0.078, 0.032)
  for (let j = 0; j < 4; j++) {
    let x = (j - 1.5) * 0.023,
      y = 0.17 + 0.012 * sin(j * 1.6)
    tube(
      h,
      skin,
      [
        [x, 0.082, 0],
        [x, 0.12, 0.006],
        [x * 0.96, y - 0.02, grip ? 0.044 : 0.015],
        [x * 0.92, grip ? y - 0.038 : y, grip ? 0.074 : 0.023],
      ],
      0.012,
    )
  }
  tube(
    h,
    skin,
    [
      [-0.03, 0.036, 0.003],
      [-0.06, 0.078, 0.025],
      [-0.048, 0.123, 0.047],
    ],
    0.018,
  )
}
export function parent(root, man) {
  let s = man ? 1 : -1,
    skin = man ? 0xbf774c : 0xeea57b
  let body = group(root, s * (man ? 0.88 : 0.84), 0, 0.24)
  body.rotation.y = -s * (man ? 0.56 : 0.66)
  body.scale.setScalar(man ? 1.07 : 1)
  const dress = man ? cloth(0x985333) : ivory,
    cape = man ? cloth(0xb78047) : deepBlue
  shade(body, 0, 0, 1.4, 0.95)
  for (let f of [-1, 1]) oval(body, 0x452411, f * 0.147, 0.066, 0.077, 0.113, 0.074, 0.222)
  loft(
    body,
    dress,
    [
      [0.052, 0.39, 0.297],
      [0.09, 0.395, 0.3],
      [0.49, 0.338, 0.25],
      [0.93, 0.272, 0.213],
      [1.08, 0.235, 0.176, 0, 0.018],
      [1.27, 0.265, 0.203, 0, 0.048],
      [1.45, 0.291, 0.188, 0, 0.099],
      [1.53, 0.217, 0.159, 0, 0.115],
      [1.565, 0.09, 0.108, 0, 0.114],
    ],
    folds,
    76,
    4,
  )
  loft(
    body,
    man ? cloth(0x594130) : cloth(0xbd8159),
    [
      [0.985, 0.259, 0.21, 0, 0.016],
      [1.032, 0.25, 0.203, 0, 0.018],
      [1.101, 0.247, 0.196, 0, 0.024],
    ],
    folds,
  )
  link(body, skin, [0, 1.51, 0.113], [0, 1.742, 0.193], 0.113, 0.089)
  let head = group(body, 0, 1.793, 0.207)
  animate(head, (t) => {
    head.rotation.order = 'YXZ'
    head.rotation.x = (man ? 0.54 : 0.6) + 0.025 * sin(t * 0.67 + s)
    head.rotation.y = -s * 0.18 + 0.04 * sin(t * 0.48 + s)
    head.rotation.z = -s * 0.09
  })
  face(head, man)
  hood(head, man)
  let mantle = group(body)
  animate(mantle, (t) => (mantle.rotation.z = 0.004 * sin(t * 1.3 + s)))
  function back(u, v) {
    let a = (u - 0.5) * (4.7 - 0.96 * v),
      w = 0.44 - 0.069 * v + 0.055 * sin(pi * v) + 0.028 * sin(a * 11 + v * 4),
      z = 0.11 * v
    return [
      sin(a) * w,
      0.081 + 1.45 * v + 0.18 * v ** 4 * cos(a) + 0.057 * sin(a * 3 + v * 3) * (1 - v),
      z - cos(a) * w * 0.87,
    ]
  }
  surface(mantle, cape, 70, 26, back)
  for (let f of [-1, 1]) {
    for (let j = 0; j < 2; j++)
      tube(
        mantle,
        j ? thread : cape,
        Array.from({ length: 16 }, (_, i) => back((1 + f) / 2 - f * j * 0.012, i / 15)),
        j ? 0.006 : 0.019,
      )
  }
  let clothNeck = man ? cloth(0xd9a86d) : cloth(0xb6d7eb)
  for (let i = 0; i < 5; i++)
    tube(
      body,
      clothNeck,
      [
        [-0.246, 1.51, 0.077],
        [-0.145, 1.45 - i * 0.02, 0.263],
        [0.026, 1.426 - i * 0.019, 0.312],
        [0.207, 1.501 - i * 0.021, 0.238],
        [0.257, 1.521, 0.11],
      ],
      0.033,
    )
  for (let f of [-1, 1]) {
    const grip = man && f == 1
    let wrist = grip
      ? [0.508, 1.298, 0.48]
      : man
        ? [-0.12, 1.125, 0.336]
        : [f * 0.048, 1.245 + f * 0.024, 0.385]
    let [x, y, z] = wrist
    let sleeve = man ? dress : blue
    let elbow = [f * 0.364, grip ? 1.118 : 1.056, 0.168]
    loft(
      body,
      sleeve,
      [
        [elbow[1] - 0.122, 0.055, 0.066, f * 0.368, 0.166],
        [elbow[1] - 0.05, 0.135, 0.132, f * 0.367, 0.166],
        [1.204, 0.143, 0.153, f * 0.346, 0.138],
        [1.418, 0.14, 0.147, f * 0.282, 0.104],
        [1.51, 0.11, 0.118, f * 0.236, 0.1],
        [1.537, 0.046, 0.074, f * 0.209, 0.096],
      ],
      (x, y, z, a) => [x + 0.008 * cos(9 * a), y, z + 0.013 * sin(7 * a + y * 8)],
    )
    let arm = group(body, ...elbow),
      d = new T.Vector3(...wrist).sub(arm.position),
      l = d.length()
    arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    loft(
      arm,
      sleeve,
      [
        [-0.112, 0.042, 0.048],
        [-0.055, 0.136, 0.141],
        [l * 0.42, 0.131, 0.162],
        [l * 0.8, 0.106, 0.141],
        [l, 0.092, 0.119],
      ],
      folds,
    )
    link(arm, thread, [0, l - 0.032, 0], [0, l - 0.015, 0], 0.122, 0.116, 24)
    link(arm, ivory, [0, l - 0.025, 0], [0, l + 0.021, 0], 0.103, 0.082, 24)
    hand(
      body,
      skin,
      wrist,
      grip ? [0.504, 1.464, 0.48] : man ? [0.045, 1.082, 0.405] : [-0.029 * f, 1.391, 0.474],
      grip,
    )
  }
  if (man) {
    tube(
      body,
      wood(0x91623b),
      [
        [0.58, 0.01, 0.53],
        [0.564, 0.7, 0.474],
        [0.498, 1.394, 0.451],
        [0.47, 1.943, 0.406],
        [0.492, 2.185, 0.391],
        [0.592, 2.282, 0.385],
        [0.696, 2.241, 0.375],
        [0.718, 2.144, 0.378],
      ],
      0.032,
      10,
      44,
    )
    for (let i = 0; i < 6; i++)
      link(
        body,
        0xc59864,
        [0.494, 1.5 + i * 0.016, 0.437],
        [0.494, 1.511 + i * 0.016, 0.437],
        0.036,
        0.036,
      )
  }
}
export function child(root) {
  let p = group(root, 0, 0.674, 1.2)
  p.rotation.y = 0.13
  p.rotation.z = -0.112
  let bundle = group(p, 0.075, 0, 0)
  animate(bundle, (t) => (bundle.scale.y = 1 + 0.024 * sin(2.66 * t)))
  let wrap = cloth(0xfff7db)
  oval(bundle, wrap, 0, 0, 0, 0.347, 0.132, 0.166)
  for (let i = 0; i < 6; i++) {
    let t = i / 5
    let band = oval(
      bundle,
      i % 2 ? wrap : ivory,
      -0.187 + 0.421 * t,
      0.003,
      0,
      0.105,
      0.15 - 0.044 * t * t,
      0.173 - 0.044 * t * t,
    )
    band.rotation.z = i < 2 ? -0.4 : 0.31
    band.rotation.y = i < 2 ? 0.21 : -0.19
  }
  let head = group(p, -0.263, 0.066, 0.008)
  head.rotation.order = 'ZYX'
  head.rotation.z = 1.31
  head.rotation.y = 0.74
  head.scale.set(0.78, 0.742, 0.78)
  oval(head, ivory, 0, 0.018, -0.087, 0.204, 0.228, 0.151)
  face(head, false, true)
  oval(p, 0xffc297, -0.111, 0.108, 0.097, 0.048, 0.043, 0.041)
  glow(root, 0, 0.83, 0.96, 2.15, 0xff9a24, 0.47)
}
