import { c, dark, gold, paper, red, mint, line, oval, path, local, end, diamond } from './ink.js'
import { Fighter, strike, invincible, active } from './duel.js'

const colors = [
  ['#198886', '#105164', '#5ce7c4', red, '#fff4d4', '#deaf83'],
  ['#67459a', '#392b63', '#c297ff', '#de4366', '#383050', '#181d38'],
  ['#a84023', '#6a2432', '#ffb73d', '#115660', '#ffbf4a', '#df682c'],
  ['#842549', '#441d3b', '#ff5135', '#e47322', '#e44832', '#8a2137'],
]
const ink = '#12182a'
function mask(id: number) {
  const [, , glow, , face, shade] = colors[id]
  // Rear ear, crown and cheek tufts.
  if (id !== 1) path(shade, [7, -29, 30, -65, 38, -33, 32, -5], 4, ink)
  else path(ink, [-29, -20, -49, -60, -16, -40, -10, -62, 20, -32])
  path(
    face,
    [
      -45, 2, -44, -21, -25, -41, 8, -42, 32, -31, 42, -11, 37, 3, 48, 13, 22, 30, 4, 33, -20, 26, -47, 19, -36,
      10, -56, 8,
    ],
    5,
    ink,
  )
  path(shade, [-40, -19, -13, -26, -13, 0, 5, 18, 34, 16, 16, 28, -7, 28, -40, 17, -30, 9, -48, 6])
  if (id === 1) {
    path(face, [-20, -34, -66, -39, -49, -22, -78, -19, -49, -4, -69, 2, -32, 11, -13, -12], 4, ink)
    line(glow, 3, -57, -14, -32, -9, -46, -3)
    path(gold, [23, 1, 43, -4, 61, 7, 55, 19, 51, 12, 24, 22, 12, 13], 4, ink)
    path('#c56728', [17, 14, 50, 8, 24, 18])
    path(glow, [-21, -30, 20, -28, 32, -21, -7, -23])
  } else {
    if (id === 2) {
      oval(shade, -34, -34, 21, 20, 5, ink)
      oval(ink, -34, -34, 11)
      for (let i = 0; i < 3; i++) path(ink, [i * 14 - 16, -36, i * 14 - 6, -37, i * 14 - 10, -21])
      path(ink, [-38, -13, -15, -6, -34, -1, -12, 6, -32, 11])
    } else {
      path(id === 3 ? gold : face, [-43, -9, -58, -61, -44, -54, -8, -32], 4, ink)
      path(id === 3 ? '#d57c28' : red, [-39, -19, -50, -51, -21, -31])
      if (id === 3) {
        path(gold, [18, -32, 32, -74, 36, -57, 31, -28], 3, ink)
        for (let i = 0; i < 4; i++) path(ink, [-27, 10 - i * 11, -68, 4 - i * 15, -39, 26 - i * 13])
      }
      diamond(16, -25, 7, id === 0 ? red : gold)
      path(id === 0 ? red : ink, [-32, -14, -9, -7, -33, -5, -17, 0, -31, 4])
    }
    path(id === 3 ? ink : paper, [-10, 4, 10, 8, 23, 3, 43, 7, 39, 15, 26, 26, 9, 25])
    path(ink, [25, 5, 43, 4, 38, 10, 31, 12])
    line(ink, 2, 18, 16, 26, 18, 34, 14)
    if (id === 3) path(paper, [9, 13, 19, 25, 16, 4])
  }
  path(ink, [-16, -18, 13, -7, 16, 2, -3, 0])
  path(id === 0 ? mint : gold, [-7, -11, 10, -5, 9, -1, 2, -3])
  path(ink, [27, -7, 40, -16, 36, -4, 28, -1])
  line(id === 0 ? red : glow, 3, -8, 5, 0, 10)
  oval(gold, -36, 7, 5, 5, 2, ink)
  line(gold, 2, -36, 10, -39, 22)
}
function segment(x: number, y: number, u: number, v: number, a: number, b: number, cloth: string, shine: string) {
  const length = Math.hypot(u - x, v - y)
  local(x, y, 1, 1, Math.atan2(v - y, u - x))
  path(
    cloth,
    [
      -6,
      -a * 0.6,
      3,
      -a,
      length * 0.73,
      -b - 3,
      length + 4,
      -b,
      length + 3,
      b,
      length * 0.65,
      b + 5,
      2,
      a,
      -7,
      a * 0.5,
    ],
    4,
    ink,
  )
  path('#0a132f55', [0, 0, length * 0.5, b * 0.53, length * 0.72, -2, length, b * 0.87, 6, a - 1])
  line(shine, 3, 4, -a + 3, length * 0.72, -b)
  end()
}
export function drawFighter(f: Fighter, id: number, t: number, armor = false) {
  const [cloth, shadow, glow, sash] = colors[id]
  const dir = id === 0 ? 1 : -1,
    a = f.age
  const wind = strike(f.pose) && a < f.wind
  const k = strike(f.pose) ? Math.max(0, Math.min(1, (a - f.wind + 4) / 4, (f.duration - a) / 12)) : 0
  const jab = f.pose === 'jab' ? k : 0,
    kick = f.pose === 'kick' ? k : 0
  const walk = f.walking ? Math.sin(t * 0.31) : 0
  const block = f.pose === 'guard',
    stun = f.pose === 'stun',
    dash = f.pose === 'dodge',
    burst = f.pose === 'burst'
  const lean = stun ? -24 : dash ? -21 : block ? -9 : wind ? -13 : jab * 31 - kick * 23
  const bob = Math.sin(t * 0.084 + id) * 3 + Math.abs(walk) * 7 + (wind ? 11 : block ? 8 : dash ? 27 : 0)
  oval('#0e102681', f.x, 579, 102, 14)
  oval('#120f22aa', f.x, 578, 74, 8)
  local(f.x, 575, dir, 1)
  if (f.pose === 'down') {
    c.translate(-26, -35)
    c.rotate(-1.28)
    c.scale(0.78, 0.78)
  }
  if (armor || invincible(f)) {
    const col = armor ? gold : mint
    for (let i = 0; i < 7; i++) {
      const x = i * 24 - 72
      const y = -((t * 5 + i * 37) % 157)
      path(col + 'bb', [x, y, x + 4, y - 25, x + 5, y + 10])
    }
  }
  if (dash) for (let i = 0; i < 6; i++) line('#cffbef99', 3, 60, -35 - i * 20, 120 + i * 13, -35 - i * 20)
  const hip = -68 + bob
  function leg(front: boolean) {
    const x = front ? 52 - 35 * walk + 105 * kick : -53 + 35 * walk + kick * 30
    const y = front ? -8 - 109 * kick - Math.max(0, -walk) * 17 : -8 - Math.max(0, walk) * 17
    const kneeX = front ? 39 + 39 * kick : -39 + 18 * walk,
      kneeY = hip + 18 - (front ? 67 * kick : 0)
    segment(0, hip, kneeX, kneeY, 22, 20, front ? shadow : dark, cloth)
    segment(kneeX, kneeY, x, y - 7, 13, 10, dark, shadow)
    for (let i = 1; i <= 3; i++) {
      const q = i * 0.18
      const u = kneeX * (1 - q) + x * q,
        v = kneeY * (1 - q) + (y - 7) * q
      line(front ? gold : cloth, 3, u - 9, v, u + 9, v + 4)
    }
    local(x, y, 1, 1, front ? -kick * 1.15 : 0)
    path(ink, [-12, -10, 9, -13, 16, -5, 25, -2, 26, 6, -15, 6], 3)
    line(gold, 3, -13, 5, 24, 5)
    end()
  }
  leg(false)
  leg(true)
  local(lean, hip)
  // Scarf tails respond to anticipation, hit recoil and stride.
  for (let j = 0; j < 2; j++) {
    const wave = Math.sin(t * 0.12 + j) * 12
    local(-14, -58, 1 - j * 0.21, 1, -0.14 + j * 0.52 + walk * 0.16)
    path(
      j ? red : sash,
      [
        0,
        0,
        -44,
        -13,
        -89,
        wave,
        -145 - jab * 24,
        -12 + wave,
        -122,
        wave + 4,
        -142,
        wave + 17,
        -87,
        wave + 15,
        -49,
        6,
        0,
        17,
      ],
      3,
      ink,
    )
    line('#ffd69799', 2, -100, wave + 6, -74, wave + 3, -44, -6)
    end()
  }
  function hand(front: boolean, x: number, y: number, ex: number, ey: number) {
    const u = front ? -21 : 15
    segment(u, -44, ex, ey, 18, 16, front ? cloth : shadow, front ? glow : cloth)
    segment(ex, ey, x, y, 13, 11, front ? shadow : dark, gold)
    local(x, y, 1, 1, Math.atan2(y - ey, x - ex))
    line(gold, 5, -9, -10, -9, 10)
    path('#5e3040', [-5, -12, 7, -16, 17, -11, 18, 7, 9, 13, -6, 11], 4, ink)
    line(gold, 3, 2, -11, 11, -9, 14, 0)
    path('#cb6741', [1, 0, 8, -2, 10, 7, 0, 9])
    end()
  }
  hand(false, block ? 41 : 60 - jab * 43, block ? -84 : -56, block ? 34 : 38, -21)
  path(cloth, [-35, -47, -13, -64, 23, -56, 34, -34, 24, -4, 43, 15, 16, 24, -4, 15, -43, 24, -27, -7], 5, ink)
  path(shadow, [-26, -40, 20, -4, 34, 14, 14, 19, -3, 9, -36, 19, -20, -5])
  line(gold, 6, 20, -54, -12, -4)
  line(dark, 6, -19, -51, 20, -8)
  line(gold, 3, -20, -49, 22, -6)
  line(ink, 14, -25, -3, 25, -6)
  line(sash, 8, -25, -3, 25, -6)
  diamond(6, -4, 9, gold)
  diamond(6, -4, 5, dark)
  local(stun ? -8 : 9, -87, 1, 1, stun ? -0.44 : wind ? 0.18 : 0.03)
  mask(id)
  end()
  path(sash, [-32, -70, 6, -57, 29, -59, 24, -43, -1, -41, -32, -52, -43, -63], 4, ink)
  line('#ffb46d', 2, -27, -62, 2, -52, 21, -52)
  const reach = burst ? k : jab
  hand(
    true,
    block ? 28 : stun ? -40 : wind ? -25 : 9 + reach * (94 - lean * 0.5),
    block ? -68 : stun ? -20 : -31 - reach * 23,
    block ? 6 : -37 + reach * 75,
    block ? -22 : -18 - reach * 29,
  )
  end()
  if (wind && id !== 0 && f.wind - a <= 12) {
    // Same anticipation beat as the HUD, visible in peripheral vision.
    const flash = f.wind - a <= 10 ? mint : gold
    const x = f.pose === 'kick' ? 52 : 60,
      y = f.pose === 'kick' ? -23 : -113
    local(x, y, 1, 1, a * 0.19)
    path(flash, [0, -26, 4, -4, 21, 0, 4, 3, 0, 25, -4, 4, -19, 0, -4, -4])
    oval(paper, 0, 0, 5)
    end()
  }
  if (block) {
    const col = a < 10 ? mint : paper
    c.beginPath()
    c.arc(2, -97, 85, -0.93, 0.93)
    c.lineWidth = 5
    c.strokeStyle = col
    c.stroke()
    diamond(88, -97, 9, col)
  }
  if (active(f) || k > 0.92) {
    if (burst) {
      const r = 145 + Math.min(1, a / 9) * 194
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.ellipse(0, -98, r - i * 23, 140 - i * 13, 0, -1.54, 1.54)
        c.lineWidth = 9 - i * 3
        c.strokeStyle = i === 0 ? mint : paper
        c.stroke()
      }
    } else path(glow, [43, -148, 118, -156, 149, -137, 163, -110, 156, -131, 131, -156, 91, -169])
  }
  if (f.flash) oval('#fff7ce77', 18, -101, 40, 56)
  end()
}
