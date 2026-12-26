import { landscape, petals } from './world.js'
import { bell, rect, text, dark, mint, oval } from './ink.js'

// Starter lab. Replace the two position markers with your fighter renderer.
const keys = new Set<string>()
let x = 346,
  frame = 0,
  stage = 0
addEventListener('keydown', (e) => {
  keys.add(e.code)
  if (e.code === 'KeyR') x = 346
  if (e.code === 'Enter' && !e.repeat) stage = (stage + 1) % 3
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
function step() {
  x = Math.max(92, Math.min(832, x + 5.4 * (Number(keys.has('KeyD')) - Number(keys.has('KeyA')))))
  frame++
}
function render() {
  landscape(stage, frame)
  for (const pos of [x, 934]) {
    oval('#15132a99', pos, 576, 66, 13)
    bell(pos, 490 + Math.sin(frame / 12) * 5, 3, pos === x)
    text(pos === x ? '玩家出生点' : '对手靶位', pos, 392, 22, dark)
  }
  petals(frame)
  rect(dark, 0, 0, 1280, 85)
  text('风铃擂台  /  起始工程     ·     场景 ' + (stage + 1), 640, 45, 30)
  rect(dark, 0, 638, 1280, 82)
  text('A D  移动     ·     R  归位     ·     Enter  切换场景     /     X = ' + Math.round(x), 640, 679, 22, mint)
}
let last = performance.now(),
  bank = 0
function tick(now: number) {
  bank += Math.min(150, now - last)
  last = now
  while (bank >= 1000 / 60) {
    step()
    bank -= 1000 / 60
  }
  render()
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
