import { c, dark, red, gold, paper, line, oval, path, rect, grad, local, end, diamond, bell } from './ink.js'

const palettes = [
  ['#53496d', '#ed7962', '#ffd88d', '#f9ad76', '#c86c60', '#874458', '#46314a', '#221e34'],
  ['#102348', '#296189', '#ffcec1', '#91b7ca', '#6383aa', '#3e537d', '#203557', '#171c36'],
  ['#1c183e', '#783550', '#fa7445', '#f39a65', '#ba5142', '#843244', '#462036', '#221328'],
]
function tower(x: number, y: number, s: number, col: string) {
  local(x, y, s)
  line(col, 3, 0, -242, 0, 0)
  for (let i = 0; i < 4; i++) oval(col, 0, -230 + 6 * i, 2 + i * 0.7)
  for (let i = 0; i < 4; i++) {
    local(0, -158 + i * 45, 0.72 + i * 0.15)
    rect(col, -31, -8, 62, 60)
    path(
      col,
      [
        0, -62, 13, -35, 39, -14, 72, -10, 88, -18, 80, -3, 52, 5, 32, 7, 0, 8, -52, 5, -80, -3, -88, -18, -72,
        -10, -39, -14, -13, -35,
      ],
    )
    rect(col, -47, 33, 94, 4)
    for (let j = -2; j <= 2; j++) rect('#ffc367', j * 11 - 2, 14, 4, 12)
    for (const d of [-1, 1]) {
      line(col, 2, 44 * d, 21, 44 * d, 37, 28 * d, 44)
      line(col, 2, 76 * d, 0, 76 * d, 13)
      oval('#ff894c', 76 * d, 14, 3, 5)
    }
    end()
  }
  end()
}
function pine(x: number, y: number, s: number, color: string) {
  local(x, y, s)
  line(color, 6, 0, 12, -8, -32, 7, -58, 5, -87)
  for (let i = 0; i < 6; i++) {
    const a = i % 2 ? 1 : -1,
      b = -80 + i * 11
    line(color, 3, 0, b + 11, a * (15 + i * 6), b - 3)
    for (let j = 0; j < 5; j++) oval(color, a * (11 + i * 5) + j * 8 - 16, b - 6 + Math.sin(j * 7 + i) * 3, 12, 5)
  }
  end()
}
function background(stage: number) {
  const [top, mid, low, mist, far, hill, cliff, ink] = palettes[stage]
  rect(grad(0, 465, top, mid, low), 0, 0, 1280, 720)
  const sun = stage === 2 ? '#ffb053' : '#fff1be'
  const glow = c.createRadialGradient(644, 237, 112, 644, 237, 338)
  glow.addColorStop(0, sun + '7a')
  glow.addColorStop(1, sun + '00')
  rect(glow, 0, 0, 1280, 600)
  oval(sun, 644, 237, 127)
  for (let i = 0; i < 45; i++) {
    const x = ((i * 337) % 1340) - 90,
      y = 70 + ((i * 83) % 236)
    oval(i % 3 ? mist + '66' : sun + '65', x, y, 20 + (i % 6) * 24, 1 + (i % 4))
  }
  for (let layer = 0; layer < 3; layer++) {
    const color = [far, hill, cliff][layer]
    const peaks = [310, 395, 463][layer]
    const ridge = [-10, 600]
    for (let x = -10; x < 1300; x += 9) {
      const y =
        peaks -
        50 * Math.cos(x * 0.011 + layer * 2) -
        30 * Math.cos(x * 0.03 + layer) -
        12 * Math.cos(x * 0.109) +
        Math.sin(x * 2) * 7
      ridge.push(x, y)
    }
    path(color, [...ridge, 1300, 600])
    if (layer === 0) tower(816, 338, 0.51, far)
    if (layer === 1) {
      tower(222, 360, 0.92, hill)
      tower(1088, 342, 1.07, hill)
      tower(984, 380, 0.68, hill)
      for (let j = 0; j < 12; j++) pine(j * 122, 409 + 35 * Math.cos(j), 0.5, hill)
    }
    rect(grad(peaks, 140, mist + '00', mist + 'cc'), 0, peaks, 1280, 140)
    for (let i = 0; i < 18; i++) {
      const x = (i * 159) % 1350,
        y = peaks + 50 + Math.sin(i * 325) * 33
      oval(mist + '66', x, y, 55 + (i % 6) * 29, 2 + (i % 4))
    }
  }
  // Ridge line bridge.
  for (let x = 284; x < 1040; x += 12) {
    const y = 411 + 41 * Math.sin(((x - 284) / 756) * Math.PI)
    rect(cliff, x, y, 13, 4)
    line(cliff, 2, x, y - 11, x + 12, y - 11 + 2 * Math.cos(((x - 284) / 756) * Math.PI))
    rect(cliff, x, y - 14, 2, 16)
  }
  for (const d of [1, -1]) {
    local(d > 0 ? 0 : 1280, 0, d, 1)
    pine(81, 454, 1.6, ink)
    pine(166, 464, 0.92, cliff)
    path(ink, [0, 423, 114, 421, 162, 443, 222, 452, 315, 535, 0, 535])
    for (let x = 0; x < 420; x += 57) {
      rect(ink, x, 468, 8, 91)
      rect(hill, x - 4, 465, 16, 6)
      diamond(x + 4, 460, 8, ink)
    }
    rect(ink, 0, 476, 411, 7)
    rect(ink, 0, 505, 411, 4)
    line(red, 3, 0, 476, 90, 504, 165, 475, 247, 504, 343, 476)
    end()
  }
  // Perspective lacquer floor and brass inlay.
  rect(grad(519, 201, hill, cliff, ink, '#101529'), 0, 519, 1280, 201)
  for (let x = -160; x < 1500; x += 88) line(ink + 'aa', 3, x, 519, (x - 640) * 2 + 640, 720)
  for (const y of [520, 535, 556, 587, 633, 701]) {
    rect(ink, 0, y, 1280, 3)
    rect(mist + '70', 0, y + 3, 1280, 2)
  }
  for (let i = 0; i < 160; i++) rect(mist + '2a', (i * 359) % 1280, 524 + ((i * 113) % 148), 5 + (i % 9) * 6, 1)
  local(640, 578, 1, 0.17)
  for (const r of [409, 393, 168, 148]) oval('transparent', 0, 0, r, r, 7, '#ffca81aa')
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6)
    path('#ffca8166', [-29, 184, 0, 211, 31, 184, 0, 337])
    diamond(0, 361, 11, gold)
  }
  bell(0, 0, 7)
  end()
  for (const d of [1, -1]) {
    local(d > 0 ? 0 : 1280, 0, d, 1)
    // Thick eaves and braided hanging rope.
    path(ink, [0, 0, 495, 0, 407, 31, 226, 66, 124, 135, 62, 153, 0, 213])
    line('#af5340', 7, 0, 173, 111, 118, 222, 56)
    for (let i = 0; i < 25; i++) {
      const x = i * 24,
        y = 112 * Math.sin((x + 80) * 0.005) - 16
      const y2 = 112 * Math.sin((x + 104) * 0.005) - 16
      line(ink, 9, x, y, x + 24, y2)
      line('#bc7853', 3, x, y - 3, x + 24, y2 - 3)
      line(ink, 4, x, y - 6, x + 4, y + 4)
    }
    end()
  }
}
const cache = document.createElement('canvas')
cache.width = 1280
cache.height = 720
let previous = -1
export function landscape(stage: number, t: number) {
  if (previous !== stage) {
    background(stage)
    cache.getContext('2d')!.drawImage(c.canvas, 0, 0)
    previous = stage
  }
  c.drawImage(cache, 0, 0)
  for (const d of [1, -1]) {
    local(d > 0 ? 0 : 1280, 0, d, 1)
    for (const [x, y, s] of [
      [87, 181, 2.2],
      [172, 146, 1],
      [363, 121, 0.73],
      [483, 81, 0.46],
    ]) {
      line(dark, 3, x, 112 * Math.sin((x + 80) * 0.005) - 16, x, y)
      local(x, y, s, s, 0.11 * Math.sin(t * 0.032 + x))
      bell(0, 0, 1.22)
      line(dark, 1, 0, 15, 0, 25)
      c.rotate(0.18 * Math.sin(t * 0.04 + x))
      path(red, [-4, 24, 4, 24, 4, 53, -5, 61], 1)
      diamond(0, 35, 3, paper)
      end()
    }
    end()
  }
  for (let i = 0; i < 8; i++) {
    const x = ((i * 47 + t * 0.38) % 1640) - 180,
      y = 235 + Math.cos(i * 34) * 37 + 26 * Math.sin(t * 0.009 + i)
    const h = Math.sin(t * 0.1 + i) * 4
    line('#5b3945', 2, x - 9, y - h, x, y + 3, x + 9, y - h)
  }
}
export function petals(t: number) {
  for (let i = 0; i < 28; i++) {
    const x = ((t * (1.1 + (i % 5) * 0.3) + i * 227) % 1380) - 50
    const y = ((i * 173 + t * 0.55) % 666) + Math.sin(t * 0.035 + i) * 13
    local(x, y, 1, 1, i + t * 0.043)
    oval(i % 2 ? '#ff9751' : '#ffe4a0', 0, 0, 3 + (i % 6), 1.5)
    end()
  }
}
