// Silent Night, Franz Xaver Gruber (1818). New instrumental setting in C, 6/8.
// Each entry gives the chord and a list of [MIDI pitch, duration in eighths].
const score = [
  ['C', 67, 3, 69, 1, 67, 2],
  ['C', 64, 6],
  ['C', 67, 3, 69, 1, 67, 2],
  ['C', 64, 6],
  ['G', 74, 4, 74, 2],
  ['G', 71, 6],
  ['C', 72, 4, 72, 2],
  ['C', 67, 6],
  ['F', 69, 4, 69, 2],
  ['F', 72, 3, 71, 1, 69, 2],
  ['C', 67, 3, 69, 1, 67, 2],
  ['C', 64, 6],
  ['F', 69, 4, 69, 2],
  ['F', 72, 3, 71, 1, 69, 2],
  ['C', 67, 3, 69, 1, 67, 2],
  ['Am', 64, 6],
  ['G', 74, 4, 74, 2],
  ['G7', 77, 3, 74, 1, 71, 2],
  ['C', 72, 6],
  ['Am', 76, 6],
  ['C', 72, 2, 67, 2, 64, 2],
  ['G7', 67, 3, 65, 1, 62, 2],
  ['C', 60, 6],
  ['C', 60, 6],
]
const chords = {
  C: [36, 48, 55, 60, 64],
  G: [43, 47, 55, 59, 62],
  F: [41, 48, 53, 57, 60],
  Am: [45, 48, 52, 57, 60],
  G7: [43, 47, 53, 59, 62],
}
let ac,
  master,
  room,
  strings,
  at,
  bar = 0,
  loop,
  timer,
  muting
const freq = (n) => 440 * 2 ** ((n - 69) / 12)
function note(n, when, duration, vol, pad = false) {
  const amp = ac.createGain(),
    a = amp.gain
  amp.connect(master)
  amp.connect(room)
  a.setValueAtTime(0.00001, when)
  a.linearRampToValueAtTime(vol, when + (pad ? 0.81 : 0.009))
  if (!pad) a.exponentialRampToValueAtTime(vol * 0.24, when + Math.min(1, duration * 0.92))
  a.exponentialRampToValueAtTime(pad ? vol * 0.8 : vol * 0.13, when + duration)
  let stop = when + duration + (pad ? 1.83 : 1.32)
  a.exponentialRampToValueAtTime(0.00001, stop)
  const partials = pad
    ? [
        [1, 0.48],
        [1.003, 0.3],
        [0.998, 0.33],
      ]
    : [
        [1, 0.65],
        [1.0014, 0.28],
        [2.001, 0.265],
        [3.005, 0.107],
        [4.01, 0.041],
        [5.028, 0.019],
      ]
  for (let [ratio, g] of partials) {
    const osc = ac.createOscillator(),
      gain = ac.createGain()
    osc.frequency.value = freq(n) * ratio
    if (pad) osc.setPeriodicWave(strings)
    gain.gain.setValueAtTime(g, when)
    if (!pad && ratio > 1.1) gain.gain.exponentialRampToValueAtTime(0.0001, when + 2.4 / ratio)
    osc.connect(gain)
    gain.connect(amp)
    osc.start(when)
    osc.stop(stop + 0.01)
  }
}
function measure() {
  let [ch, ...line] = score[bar],
    v = chords[ch],
    unit = bar >= 21 ? 0.56 : 0.474 + 0.012 * Math.sin(bar * 1.52),
    time = at
  if (bar !== 23)
    for (let i = 0; i < line.length; i += 2) {
      let len = line[i + 1] * unit
      note(line[i], time, len * 1.18, (i === 0 ? 0.153 : 0.124) * (1 + 0.071 * Math.sin(bar)))
      time += len
    }
  note(v[0], at, unit * 5, 0.064)
  ;[2, 3, 4, 3].forEach((n, j) => {
    if (bar !== 23) note(v[n], at + unit * [1, 2, 3, 5][j] + 0.014, 1.64, j === 2 ? 0.039 : 0.032)
  })
  if (bar !== 23) [1, 2, 3].forEach((n) => note(v[n], at, unit * 6, 0.017, true))
  at += unit * 6
  bar = (bar + 1) % score.length
  if (!bar) at += 1.26
}
function schedule() {
  while (at < ac.currentTime + 1) measure()
}
function ambience() {
  const hz = ac.sampleRate,
    len = hz * 12,
    buf = ac.createBuffer(1, len, hz),
    wave = buf.getChannelData(0)
  let wind = 0
  for (let i = 0; i < len; i++) {
    let t = i / hz
    wind = 0.989 * wind + 0.011 * (Math.random() - 0.5)
    let chirp = Math.max(0, Math.sin(t * Math.PI * 0.667)) ** 10 * Math.max(0, Math.sin(t * 85)) ** 2
    wave[i] =
      wind * 0.093 * (1 + 0.26 * Math.sin((t * Math.PI) / 3)) +
      0.0016 * chirp * Math.sin(2 * Math.PI * 3286 * t)
  }
  loop = ac.createBufferSource()
  loop.buffer = buf
  loop.loop = true
  loop.connect(master)
  loop.start()
}
function init() {
  ac = new (window.AudioContext || window.webkitAudioContext)()
  master = ac.createGain()
  master.gain.value = 0
  master.connect(ac.destination)
  strings = ac.createPeriodicWave(
    new Float32Array(7),
    Float32Array.of(0, 1, 0.38, 0.28, 0.11, 0.058, 0.036),
  )
  const reverb = ac.createConvolver(),
    tail = ac.createBuffer(2, ac.sampleRate * 3, ac.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    let a = tail.getChannelData(ch)
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3
  }
  reverb.buffer = tail
  room = ac.createGain()
  room.gain.value = 0.26
  room.connect(reverb)
  reverb.connect(master)
  at = ac.currentTime + 0.13
  ambience()
}
export async function music(on) {
  if (!ac) init()
  clearTimeout(muting)
  clearInterval(timer)
  if (on) {
    await ac.resume()
    schedule()
    timer = setInterval(schedule, 350)
  }
  master.gain.setTargetAtTime(on ? 0.76 : 0, ac.currentTime, on ? 0.09 : 0.037)
  if (!on) muting = setTimeout(() => ac.suspend(), 230)
}
