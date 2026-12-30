import { settings } from './storage'
let context: AudioContext | undefined
export function unlock() {
  if (!settings.sound || !window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
}
// Short, non-musical synthesized cues. Nothing plays until a user gesture.
export function cue(name: 'day' | 'move' | 'star' | 'year') {
  const ctx = context
  if (!settings.sound || !ctx || ctx.state !== 'running') return
  const count = { day: 3, move: 1, star: 6, year: 15 }[name]
  for (let i = 0; i < count; i++) {
    const t = ctx.currentTime + (name === 'year' ? i * 0.13 : name === 'star' ? i * 0.045 : 0)
    const gain = ctx.createGain()
    const length = name === 'move' ? 1.7 : name === 'day' ? 0.95 : 0.55
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(
      (name === 'move' ? 0.065 : 0.035) / (1 + i * 0.45),
      t + (name === 'move' ? 0.62 : 0.013),
    )
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    gain.connect(ctx.destination)
    if (name === 'move') {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let k = 0; k < samples.length; k++) samples[k] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(260, t)
      filter.frequency.exponentialRampToValueAtTime(1800, t + 1.6)
      noise.buffer = buffer
      noise.connect(filter).connect(gain)
      noise.start(t)
      noise.stop(t + length)
    } else {
      const osc = ctx.createOscillator()
      osc.frequency.value = name === 'day' ? [654, 1312, 1955][i] : 700 + Math.random() * 1850
      osc.connect(gain)
      osc.start(t)
      osc.stop(t + length)
    }
  }
}
