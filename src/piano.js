// Every file on the board is a note. In German notation A to H are all note names:
// B is B flat and H is B natural. Ranks 5 to 8 sound an octave higher.
const files = [220, 233.08, 261.63, 293.66, 329.63, 349.23, 392, 493.88]
let context, out

export function setSound(on) {
  if (on && !context) {
    context = new AudioContext()
    out = context.createGain()
    out.gain.value = 0.32
    const limiter = context.createDynamicsCompressor()
    out.connect(limiter).connect(context.destination)
  }
  if (context) on ? context.resume() : context.suspend()
}

export function note(file, rank = 3) {
  if (context?.state !== 'running') return
  const t = context.currentTime, f = files[file] * (rank > 3 ? 2 : 1)
  const tone = context.createBiquadFilter(), gain = context.createGain()
  tone.type = 'lowpass'
  tone.frequency.setValueAtTime(f * 9, t)
  tone.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.9)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.5, t + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.16, t + 0.28)
  gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.2)
  tone.connect(gain).connect(out)
  for (const [partial, level] of [[1, 1], [2.001, 0.42], [3.004, 0.2], [4.01, 0.1], [5.02, 0.05]]) {
    const o = context.createOscillator(), g = context.createGain()
    o.frequency.value = f * partial
    g.gain.value = level
    o.connect(g).connect(tone)
    o.start(t)
    o.stop(t + 2.3)
  }
}
