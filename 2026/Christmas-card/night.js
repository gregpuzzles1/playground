import {
  T,
  V,
  mesh,
  scene,
  group,
  basic,
  oval,
  loft,
  box,
  surface,
  put,
  link,
  glow,
  tex,
  animate,
  r,
  rand,
  pick,
  sin,
  cos,
  tau,
  pi,
  abs,
  max,
  min,
} from './studio.js'
import { blades } from './stable.js'
export const sky = group(scene)
const time = { value: 0 }
export function heaven() {
  const dome = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;
 float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 float fbm(vec2 p){float s=0.,a=.53;for(int i=0;i<6;i++){s+=a*noise(p);p=mat2(1.7,1.3,-1.3,1.7)*p;a*=.53;}return s;}
 void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);vec2 p=vec2(atan(d.x,-d.z),asin(d.y));p.x=mix(p.x,abs(p.x),smoothstep(2.27,3.14,abs(p.x)));
 float n=fbm(p*7.+11.);float band=exp(-abs(p.y-.29+.21*sin(p.x*3.)+.19*(n-.5))*15.);
 vec3 c=mix(vec3(.025,.063,.166),vec3(.098,.275,.525),exp(-h*6.4));
 c+=vec3(.25,.22,.19)*exp(-h*18.)*(.65+n);
 c+=vec3(.065,.19,.35)*pow(n,2.)*(.6+1.8*band);
 c+=vec3(.13,.09,.19)*max(0.,fbm(p*25.)-.27)*band;
 c+=.018*(hash(gl_FragCoord.xy)-.5);gl_FragColor=vec4(c,1.);
 }`,
  })
  let space = mesh(sky, new T.SphereGeometry(84, 48, 28), dome)
  space.renderOrder = -5
  let pos = [],
    attr = []
  for (let i = 0; i < 13500; i++) {
    let a = r(-pi, pi),
      b = r(-0.05, 0.94),
      w = rand() ** 6
    pos.push(72 * sin(a) * cos(b), 72 * sin(b), -72 * cos(a) * cos(b))
    attr.push(0.55 + w * 2.21, r(0, 6.28), r(0.6, 2.1))
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('data', new T.Float32BufferAttribute(attr, 3))
  let m = new T.ShaderMaterial({
    uniforms: { time, dpr: { value: 1 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `uniform float time,dpr;attribute vec3 data;varying vec3 tint;void main(){float lum=.68+.28*sin(time*data.z+data.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.+data.x*1.35)*dpr;tint=mix(vec3(.74,.87,1.),vec3(1.,.83,.56),step(4.8,data.y))*lum*data.x*.78;}`,
    fragmentShader: `varying vec3 tint;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);gl_FragColor=vec4(tint,exp(-d*d*26.)+.13*exp(-d*d*10.));}`,
  })
  let points = new T.Points(g, m)
  sky.add(points)
  points.renderOrder = -2
  let star = group(sky, 0, 14, -59)
  let shine = tex(1024, 1024, (c, w, h) => {
    c.translate(512, 512)
    c.globalCompositeOperation = 'lighter'
    function ray(a, l, b, s) {
      c.save()
      c.rotate(a)
      let grad = c.createLinearGradient(0, 0, 0, l)
      grad.addColorStop(0, 'rgba(255,249,216,' + s + ')')
      grad.addColorStop(0.35, 'rgba(255,211,123,' + s * 0.68 + ')')
      grad.addColorStop(1, 'rgba(255,220,147,0)')
      c.fillStyle = grad
      c.beginPath()
      c.moveTo(0, l)
      c.lineTo(-b, 0)
      c.lineTo(b, 0)
      c.fill()
      c.restore()
    }
    for (let i = 0; i < 105; i++) ray(r(0, tau), r(46, 265), r(1, 7), r(0.036, 0.21))
    for (let i = 0; i < 8; i++) {
      let l = i % 2 ? 157 : i === 0 ? 512 : i === 4 ? 365 : 312
      ray((i * pi) / 4, l, 19, 0.49)
      ray((i * pi) / 4, l, 7, 1)
      ray((i * pi) / 4, l * 0.88, 3, 1)
    }
  })
  let core = put(
    star,
    new T.Sprite(
      new T.SpriteMaterial({
        map: shine,
        fog: false,
        toneMapped: false,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
  )
  core.scale.setScalar(12.7)
  let halo = glow(star, 0, 0, 0.03, 16, 0xffb74d, 0.78)
  glow(star, 0, 0, 0.065, 5.4, 0xffecc0, 1)
  glow(star, 0, 0, 0.083, 1.75, 0xffffff, 1)
  let shaft = group(scene)
  let rays = tex(256, 512, (c, w, h) => {
    for (let i = 0; i < w; i++) {
      let a = Math.pow(1 - abs(i - 128) / 128, 2) * (0.57 + rand() * 0.43),
        g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, 'rgba(255,241,186,0)')
      g.addColorStop(0.22, 'rgba(255,226,147,' + a * 0.22 + ')')
      g.addColorStop(0.8, 'rgba(255,211,133,' + a * 0.106 + ')')
      g.addColorStop(1, 'rgba(255,195,92,0)')
      c.fillStyle = g
      c.fillRect(i, 0, 1, h)
    }
  })
  surface(
    shaft,
    basic(0xffebc4, {
      side: T.DoubleSide,
      map: rays,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    2,
    1,
    (u, v) => [(u - 0.5) * (2.86 - v * 2.66), 0.14 + v * 3.9, 1.39 + v * 0.15],
  )
  let orig = []
  for (let i = 0; i < 128; i++) orig.push([r(-1, 1), r(0, 2.6), r(0.45, 1.7)])
  const dust = new T.BufferGeometry(),
    dp = new T.Float32BufferAttribute(new Float32Array(384), 3)
  dust.setAttribute('position', dp)
  let dustcloud = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.011,
      color: 0xffdc8a,
      blending: T.AdditiveBlending,
      opacity: 0.82,
      transparent: true,
      depthWrite: false,
    }),
  )
  shaft.add(dustcloud)
  animate(star, (t) => {
    time.value = t
    halo.material.opacity = 0.73 + 0.11 * sin(t * 1.23)
    core.scale.setScalar(12.7 + 0.43 * cos(t * 1.256))
    orig.forEach(([x, y, z], i) =>
      dp.setXYZ(
        i,
        x + 0.079 * sin(i + t * 0.54),
        0.36 + ((y + t * 0.063) % 2.6),
        z + 0.079 * cos(i + t * 0.52),
      ),
    )
    dp.needsUpdate = true
  })
  return (dpr, sy, scale) => {
    m.uniforms.dpr.value = dpr
    star.position.y = sy * 59
    star.scale.setScalar(scale)
  }
}
const terrain = tex(512, 512, (c, w, h) => {
  c.fillStyle = '#67493a'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 65000; i++) {
    c.fillStyle = pick(['#542e1f52', '#f6c2755e', '#351f1957', '#bb795835'])
    let l = r(0.4, i < 500 ? 22 : 3)
    c.fillRect(r(0, 512), r(0, 512), l, l * 0.62)
  }
})
terrain.repeat.set(25, 25)
export function landscape(root) {
  let ground = mesh(
    root,
    new T.PlaneGeometry(82, 82),
    new T.MeshStandardMaterial({ map: terrain, bumpMap: terrain, bumpScale: 0.034 }),
  )
  ground.rotation.x = -pi / 2
  ground.receiveShadow = true
  const windowMat = basic(0xffac43, { toneMapped: false }),
    darks = [0x182646, 0x243966, 0x243761, 0x2d426e]
  windowMat.name = 'window'
  const rockG = new T.DodecahedronGeometry(1, 0)
  function rock(x, y, z, s) {
    let o = mesh(root, rockG, pick([0x695649, 0x50403a, 0x45373a, 0x594a43]), x, y, z)
    o.scale.set(s, r(0.41, 0.83) * s, s * 0.77)
    o.rotation.set(r(-0.37, 0.37), r(0, 6), r(-0.25, 0.25))
  }
  for (let k = 0; k < 4; k++) {
    let distance = 40 - k * 7
    surface(root, basic(darks[3 - k], { side: T.DoubleSide }), 330, 1, (u, v) => {
      let a = tau * u,
        b = a + 1.73 * k
      let y =
        4.06 +
        sin(6 * b) * 1.01 +
        cos(b * 13) * 0.49 +
        sin(b * 33) * 0.224 +
        sin(b * 69) * 0.094 +
        sin(b * 117) * 0.068
      return [distance * sin(a), v ? y - 0.49 * k : -2, -distance * cos(a)]
    })
  }
  // Houses cluster on terraced outcrops, in a ring around the stable.
  for (let [az, width, size] of [
    [-0.49, 0.325, 1],
    [0.53, 0.36, 0.97],
    [-1.796, 0.39, 0.93],
    [2.55, 0.73, 0.83],
    [1.58, 0.284, 0.81],
  ]) {
    let hill = group(root)
    hill.rotation.y = -az
    for (let k = 0; k < 5; k++) {
      let d = 20.7 - k * 1.66,
        w = width * d,
        levels = (4 - k) * 0.51 * size
      for (let j = 0; j < Math.floor((2 * w) / 0.77); j++) {
        let x = -w + j * 0.77 + r(-0.27, 0.27),
          y = levels * (1 - 0.75 * (x / w) ** 2) + 0.21 + r(-0.14, 0.32),
          b = r(0.66, 1.24),
          h = r(0.65, 1.337) * size
        let a = group(hill, x, y, -d + r(-0.332, 0.33))
        a.rotation.y = r(-0.39, 0.39)
        let c = pick([0x897870, 0x625969, 0x948474, 0x545067, 0x6c5c55])
        box(a, c, 0, (h - y) / 2 - 0.12, 0, b, h + y + 0.24, 0.93)
        box(a, c, 0, h - 0.046, 0, b + 0.044, 0.093, 0.98)
        if (rand() < 0.228) oval(a, c, 0, h, 0, b * 0.433, b * 0.438, 0.405)
        if (rand() < 0.133) {
          let t = h + 0.772
          box(a, c, 0, h + 0.38, 0, 0.466, 0.772, 0.475)
          oval(a, c, 0, t, 0, 0.236, 0.271, 0.237)
          box(a, windowMat, 0, h + 0.509, 0.24, 0.08, 0.154, 0.016)
        }
        for (let q of [-1, 1])
          if (rand() < 0.63) {
            let win = box(a, windowMat, q * b * 0.218, h - 0.334, 0.467, 0.074, r(0.105, 0.19), 0.024)
            if (rand() < 0.239) glow(a, win.position.x, h - 0.325, 0.499, 0.77, 0xff962c, 0.604)
          }
      }
    }
  }
  for (let j = 0; j < 490; j++) {
    let a = r(0, tau),
      d = r(4.12, 10.2)
    rock(d * sin(a), 0, d * cos(a), r(0.04, 0.312))
  }
  for (let j = 0; j < 162; j++) {
    let x = r(-4, 4),
      z = r(-2.4, 3.86)
    rock(x, 0.006, z, r(0.014, 0.077))
  }
  let grass = []
  for (let j = 0; j < 480; j++) {
    let a = r(0, tau),
      d = r(3.54, 9),
      x = d * sin(a),
      z = d * cos(a),
      h = r(0.127, 0.527)
    if (z > 1.95 && abs(x) < 2.85) continue
    for (let i = 0; i < 27; i++) {
      let b = r(0, tau),
        w = r(0.146, 0.47)
      grass.push([
        [x + 0.064 * sin(b), 0.008, z + 0.064 * cos(b)],
        [x + w * sin(b), h * r(0.26, 1.175), z + w * cos(b)],
        r(0.009, 0.054),
        pick([0x9d833f, 0x626338, 0x938358, 0x6c612f]),
      ])
    }
  }
  blades(root, grass)
  for (let k = 0; k < 61; k++) {
    let a = r(0, tau),
      d = r(11.9, 14.2)
    oval(
      root,
      0x232033,
      cos(a) * d,
      -0.26,
      sin(a) * d,
      r(0.98, 2.79),
      r(0.53, 1.04),
      r(0.99, 2.23),
      true,
    )
  }
  for (let [x, z, h, tilt] of [
    [-4.43, -0.71, 4.16, 0.62],
    [4.88, -1.362, 4.61, -0.57],
    [5.89, -2.9, 3.7, 0.24],
    [-6.58, -4.28, 3.86, 0.39],
    [6.83, 5.76, 4.6, 0.31],
    [-6.1, 6.24, 4.48, -0.57],
  ])
    palm(root, x, z, h, tilt)
}
function palm(root, x, z, h, tilt) {
  let p = group(root, x * 1.94, 0, z * 1.94 - 8.85),
    leaves = []
  p.scale.setScalar(1.55)
  if (z > 0) {
    p.position.set(x * 2, 0, z * 2)
  }
  for (let j = 0; j < 32; j++) {
    let t = j / 32,
      u = (j + 1.21) / 32,
      w = 0.142 - 0.058 * t
    link(p, 0x634432, [tilt * t * t, h * t, 0], [tilt * u * u, h * u, 0], w, w + 0.036, 8)
  }
  for (let k = 0; k < 19; k++) {
    let a = k * 2.4,
      l = r(1.17, 2.162),
      lift = r(0.095, 1.18),
      c = pick([0x35462d, 0x44502a, 0x2d442d, 0x555d30])
    function point(t) {
      return [
        tilt + sin(a) * t * l,
        h + lift * t * 2 - (lift + 0.64) * t * t * 1.31 + 0.46 * t,
        cos(a) * t * l,
      ]
    }
    let C = point(0)
    for (let i = 1; i <= 22; i++) {
      let t = i / 22,
        A = point(t),
        d = 0.38 * sin(t * pi) ** 0.48
      if (i % 3 == 0) {
        link(p, c, C, A, 0.018, 0.016, 5)
        C = A
      }
      for (let s of [-1, 1]) {
        let b = point(t + 0.12 * (1 - t))
        leaves.push([
          A,
          [
            b[0] + s * d * cos(a) + 0.14 * sin(a),
            b[1] - d * r(0.56, 1.59),
            b[2] - s * d * sin(a) + 0.14 * cos(a),
          ],
          r(0.048, 0.102),
          c,
        ])
      }
    }
  }
  blades(p, leaves)
}
