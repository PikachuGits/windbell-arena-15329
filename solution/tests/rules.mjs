import assert from 'node:assert/strict'
import { Duel, spend } from '../dist/duel.js'
import { rounds, sequence } from './routes.mjs'
import { log } from './driver.mjs'

const report = []
function expect(id, input, actual, expected) {
  report.push({ id, input, expected, actual })
  log('rules', report)
  assert.deepStrictEqual(actual, expected, id)
  console.log('PASS', id)
}
let g
function step(held = [], edges = []) {
  g.step(new Set(held), new Set(edges))
}
function press(key) {
  step([], [key])
}
function start() {
  g = new Duel()
  press('enter')
}
function go(frame, held = []) {
  assert.ok(frame >= g.frame)
  while (g.frame < frame) {
    assert.equal(g.screen, 'fight')
    step(held)
  }
}
start()
const fresh = g.snapshot()
for (const [stock, result] of [
  [0, null],
  [1, null],
  [2, null],
  [3, 0],
  [4, 1],
  [7, 4],
  [-1, null],
  [2.5, null],
  [8, null],
  ['3', null],
  [NaN, null],
]) {
  expect(
    'N01-' + String(stock) + '-' + typeof stock,
    { stock: String(stock), type: typeof stock },
    spend(stock),
    result,
  )
}
expect('N02', '7 - 3 × 2', [(([s, n]) => s - 3 * n)([7, 2]), spend(spend(7))], [1, 1])
const guards = [199, 314, 420, 531, 644, 755, 867, 992]
for (const f of guards) {
  go(f)
  go(f + 7, ['guard'])
}
expect('N03', { guards, hold: 7 }, [g.frame, g.parries, g.bells], [999, 8, 7])
go(1010)
press('burst')
expect('N04', '1010 L', [g.bells, g.blasts], [4, 1])
go(1050)
press('burst')
expect('N05', '1050 L', [g.bells, g.blasts], [1, 2])
go(1080)
expect('N06-push', '1080 enemy x', g.snapshot().e.x, 830.21)
go(1090)
press('burst')
expect('N06', '1090 L', [g.bells, g.blasts, g.enemy.hp], [1, 2, 32])
press('reset')
expect('N07', 'R after spending', g.snapshot(), fresh)
go(165)
press('jab')
go(171)
expect('N08', '165 J then advance to 171', [g.player.age, g.enemy.hp], [5, 80])
go(172)
expect('N09', 'advance to 172', [g.player.age, g.enemy.hp], [6, 71])
go(190)
expect('N10', 'advance to 190', g.enemy.hp, 71)
for (const [frame, hp, bells] of [
  [195, 96, 0],
  [196, 100, 1],
  [205, 100, 1],
  [206, 83, 0],
]) {
  start()
  go(frame)
  go(207, ['guard'])
  expect('N11-' + frame, { holdAfter: frame, until: 207 }, [g.player.hp, g.bells], [hp, bells])
}
// Walk into left wall so dodge cannot leave the attack box.
for (const [frame, hp] of [
  [269, 83],
  [270, 100],
  [283, 100],
]) {
  start()
  go(frame, ['left'])
  press('dodge')
  go(284)
  expect(
    'N12-' + frame,
    { leftUntil: frame, dodgeAfter: frame, inspect: 284 },
    [g.player.x, g.player.hp],
    [92, hp],
  )
  if (frame === 270) {
    expect('N13', '284 age 13', g.snapshot().p.iframes, true)
    go(285)
    expect(
      'N14',
      '285 active kick hits on first vulnerable frame',
      [g.snapshot().p.iframes, g.player.hp],
      [false, 83],
    )
  }
}
start()
press('dodge')
go(25)
press('dodge')
expect('N15', '0 Shift, 25 Shift', [g.player.pose, g.cooldown], ['idle', 26])
go(51)
press('dodge')
expect('N16', '51 Shift', [g.player.pose, g.cooldown], ['dodge', 51])
start()
go(1176)
expect('N17', '1176 ticks idle', [g.screen, g.player.hp], ['lost', 0])
press('enter')
expect('N18', 'Enter after loss', g.snapshot(), fresh)
function play() {
  start()
  return rounds.map((round, i) => {
    if (i) press('enter')
    for (const [frame, key, action] of sequence(round)) {
      go(frame)
      if (action === 'down') go(frame + 7, ['guard'])
      if (action === 'press') press(key === 'l' ? 'burst' : 'kick')
    }
    go(round.end)
    assert.equal(g.screen, i === 2 ? 'won' : 'clear')
    return g.snapshot()
  })
}
const first = play()
expect('N19', 'two full runs from seed 15329, tests/routes.mjs', play(), first)
press('reset')
expect('N20', 'R from won', g.snapshot(), fresh)
// Diagnostic policy. Reproduce constant tapping at different intervals.
const balance = []
for (const attack of ['jab', 'kick'])
  for (const interval of [7, 9, 12, 16, 20, 25, 30, 40]) {
    g = new Duel()
    for (let i = 0; i < 8000; i++) {
      if (['lost', 'won'].includes(g.screen)) break
      if (g.screen !== 'fight') press('enter')
      else step(['right'], i % interval ? [] : [attack])
    }
    balance.push({ attack, interval, terminal: g.snapshot() })
  }
log('balance', balance)
expect(
  'N21',
  'D held, tap K every 16 ticks',
  balance.find((v) => v.attack === 'kick' && v.interval === 16).terminal.screen,
  'lost',
)
