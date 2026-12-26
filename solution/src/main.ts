import { Duel, keyMap } from './duel.js'
import { render } from './view.js'

const game = new Duel()
const down = new Set<string>(),
  press = new Set<string>()
let sound: AudioContext | undefined,
  mute = false
function effect(kind: string) {
  if (mute || !sound) return
  const tone = sound.createOscillator(),
    gain = sound.createGain(),
    now = sound.currentTime
  const ring = kind === 'parry' || kind === 'cast'
  tone.type = ring ? 'sine' : 'triangle'
  tone.frequency.setValueAtTime(ring ? 1350 : kind === 'block' ? 370 : 155, now)
  tone.frequency.exponentialRampToValueAtTime(ring ? 1180 : 42, now + 0.12)
  gain.gain.setValueAtTime(ring ? 0.1 : 0.28, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + (ring ? 0.48 : 0.18))
  tone.connect(gain)
  gain.connect(sound.destination)
  tone.start()
  tone.stop(now + 0.5)
}
window.addEventListener('keydown', (ev) => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return
  const key = keyMap[ev.code]
  if (!key && ev.code !== 'KeyM') return
  ev.preventDefault()
  if (ev.repeat) return
  if (window.AudioContext && !sound) sound = new AudioContext()
  if (ev.code === 'KeyM') {
    mute = !mute
    return
  }
  down.add(ev.code)
  press.add(key)
})
window.addEventListener('keyup', (ev) => down.delete(ev.code))
window.addEventListener('blur', () => {
  down.clear()
  press.clear()
  if (game.screen === 'fight') game.step(new Set(), new Set(['pause']))
})
// Read-only copy for input replays. There is no state injection or test mode.
Object.defineProperty(window, 'readDuel', { value: () => game.snapshot() })
const tick = 1000 / 60
let previous = performance.now(),
  bank = 0,
  time = 0
function loop(now: number) {
  bank += Math.min(150, Math.max(0, now - previous))
  previous = now
  while (bank >= tick - 1e-7) {
    const last = game.signals.at(-1)
    game.step(new Set([...down].map((k) => keyMap[k])), press)
    press.clear()
    const latest = game.signals.at(-1)
    if (latest && latest !== last) effect(latest.kind)
    if (game.screen !== 'pause') time++
    bank -= tick
  }
  render(game, time, mute)
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
