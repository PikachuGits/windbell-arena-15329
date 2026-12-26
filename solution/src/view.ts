import { Duel, strike, PARRY } from './duel.js'
import {
  c,
  dark,
  red,
  gold,
  paper,
  mint,
  line,
  oval,
  path,
  rect,
  text,
  local,
  end,
  diamond,
  bell,
  grad,
} from './ink.js'
import { drawFighter } from './fighter.js'
import { landscape, petals } from './world.js'

function plaque(x: number, y: number, w: number, h: number, color = dark) {
  const l = x - w / 2,
    r = x + w / 2
  path(color, [l + 11, y - h / 2, r - 9, y - h / 2, r, y, r - 11, y + h / 2, l + 6, y + h / 2, l, y + 3])
}
function button(label: string, t: number, y: number) {
  const w = 314 + Math.cos(t * 0.065) * 5
  plaque(640, y + 4, w + 6, 55, dark)
  plaque(640, y, w, 54, red)
  plaque(640, y, w - 8, 46, '#b12826')
  text(label, 640, y + 1, 23)
  diamond(516, y, 5, gold)
  diamond(764, y, 5, gold)
}
function title(t: number) {
  rect(grad(0, 145, '#111526ab', '#11152600'), 0, 0, 1280, 145)
  text('云  上  三  关', 640, 63, 21, paper, 'center', true)
  for (const d of [-1, 1]) {
    line(gold, 2, 640 + d * 102, 63, 640 + d * 165, 63)
    diamond(640 + d * 182, 63, 6, gold)
  }
  local(640, 202, 1, 1, -0.055)
  c.transform(1, 0, -0.12, 1, 0, 0)
  path('#9e2e22', [-288, 75, 124, 67, 268, 76, 216, 79, 256, 83, -210, 83, -175, 77])
  for (let i = 0; i < 4; i++) {
    const x = -206 + i * 137,
      y = i % 2 ? 5 : -6
    text('风铃擂台'[i], x + 3, y + 6, 139, '#e8824f', 'center', true)
    text('风铃擂台'[i], x, y, 139, '#18172a', 'center', true)
  }
  rect('#ae2c26', 276, -68, 36, 68)
  text('风', 294, -48, 25, paper, 'center', true)
  text('铃', 294, -18, 25, paper, 'center', true)
  end()
  plaque(640, 351, 410, 46)
  text('招架得铃   ◆   三铃震退   ◆   挑战三关', 640, 352, 19, gold)
  button('ENTER    登 上 擂 台', t, 486)
  plaque(640, 545, 273, 31, '#131a2dec')
  text('P  暂停查招      ·      M  声音', 640, 545, 17, paper)
}
function bar(game: Duel) {
  const p = game.player,
    e = game.enemy
  rect(grad(0, 157, '#0c1329ed', '#10132600'), 0, 0, 1280, 157)
  for (let i = 0; i < 2; i++) {
    const f = i ? e : p,
      col = i ? '#ff8057' : mint
    local(i ? 1280 : 0, 0, i ? -1 : 1, 1)
    path(dark, [43, 53, 553, 53, 533, 88, 61, 88], 2, gold)
    path('#613749', [53, 60, 541, 60, 529, 81, 63, 81])
    c.save()
    c.beginPath()
    c.rect(53, 59, (488 * f.hp) / f.max, 23)
    c.clip()
    path(col, [53, 60, 541, 60, 529, 81, 63, 81])
    line('#ffffff80', 3, 56, 62, 538, 62)
    c.restore()
    for (let j = 1; j < 10; j++) line('#18203766', 2, 53 + j * 48.8, 60, 53 + j * 48.8, 81)
    end()
    text(i ? game.rival.name : '白岚', i ? 1218 : 62, 32, 28, paper, i ? 'right' : 'left', true)
    text(i ? '对 手' : '侠 客', i ? 1138 : 142, 35, 15, col, i ? 'right' : 'left')
    text(f.hp + ' / ' + f.max, i ? 750 : 530, 34, 20, paper, i ? 'left' : 'right')
  }
  plaque(640, 55, 153, 85)
  text('第 ' + ['一', '二', '三'][game.stage] + ' 关', 640, 38, 17, gold)
  text(game.rival.arena, 640, 71, 25, paper, 'center', true)
  plaque(252, 113, 386, 39, '#131a2deb')
  for (let i = 0; i < 7; i++) bell(88 + i * 30, 112, 0.8, i < game.bells)
  text(game.bells >= 3 ? 'L  震退就绪' : game.bells + ' / 3  震退', 354, 114, 18, game.bells >= 3 ? mint : paper)
  plaque(1141, 113, 143, 39)
  text(
    game.cooldown ? '闪避 ' + Math.ceil(game.cooldown / 6) / 10 + 's' : '闪避就绪',
    1141,
    114,
    17,
    game.cooldown ? paper : mint,
  )
  const f = game.enemy
  if (strike(f.pose) && f.age < f.wind) {
    const x = Math.max(125, Math.min(f.x, 1155)),
      r = f.wind - f.age
    const ready = r <= PARRY
    plaque(x, 267, 209, 54)
    text(
      ready ? '空格 · 架！' : game.armor ? '霸体 · 重腿' : f.pose === 'kick' ? '重 腿' : '快 拳',
      x,
      260,
      21,
      ready ? mint : gold,
    )
    rect('#673c4c', x - 86, 279, 172, 7)
    rect(ready ? mint : gold, x - 86, 279, (172 * r) / f.wind, 7)
    rect(mint, x - 86, 279, (172 * Math.min(PARRY, r)) / f.wind, 7)
    diamond(x, 304, 7, ready ? mint : gold)
  }
  if (game.frame < 260) {
    plaque(640, 161, 438, 39, '#131a2ddb')
    text(game.rival.tip, 640, 162, 18, paper)
  }
}
function controls(mute: boolean) {
  rect('#10182a', 0, 638, 1280, 82)
  line('#a2734d', 2, 0, 638, 1280, 638)
  const items = [
    ['A D', '移动', 42],
    ['J', '快拳', 178],
    ['K', '重腿', 295],
    ['空格', '格挡 / 初按招架', 410],
    ['L', '三铃震退', 668],
    ['Shift', '后闪', 825],
    ['P', '招表', 976],
    ['M', mute ? '已静音' : '声音开', 1100],
  ] as const
  for (const [key, info, x] of items) {
    const w = key.length > 1 ? 64 : 36
    rect('#524258', x, 664, w, 36)
    rect(paper, x, 660, w, 35)
    text(key, x + w / 2, 679, 18, dark)
    text(info, x + w + 10, 680, 18, paper, 'left')
  }
}
function panel(game: Duel, t: number) {
  const pause = game.screen === 'pause',
    lost = game.screen === 'lost',
    won = game.screen === 'won'
  rect('#070b1b80', 0, 0, 1280, 638)
  const h = pause ? 470 : 369
  plaque(640, 322, 602, h + 5, gold)
  plaque(640, 322, 596, h, '#161c30')
  const top = 322 - h / 2
  text(
    '0' + (game.stage + 1) + '   ◇   ' + game.rival.arena + '   /   ' + game.rival.name,
    640,
    top + 36,
    18,
    gold,
  )
  text(
    pause ? '暂 歇' : lost ? '惜 败' : won ? '三 关 破 · 风 铃 鸣' : '胜 负 已 分',
    640,
    top + 103,
    49,
    lost ? '#ff8057' : mint,
    'center',
    true,
  )
  if (pause) {
    const rows = [
      ['A / D 或 ← →', '左右走位，自动面向敌人'],
      ['J 快拳  /  K 重腿', '近打抢先，远踢伤害更高'],
      ['按住空格', '格挡减伤，仍会扣血'],
      ['空格初按 10 帧', '命中前招架，得铃并眩晕对手'],
      ['L 消耗三铃', '范围震退，可打断金光霸体'],
      ['Shift 后闪', '起手 14 帧无敌，有冷却'],
    ]
    rows.forEach(([a, b], i) => {
      text(a, 410, top + 166 + i * 35, 18, gold, 'left')
      text(b, 866, top + 166 + i * 35, 18, paper, 'right')
    })
    text('P  继续对决       /       R  从首关重开', 640, top + 422, 21, mint)
  } else {
    text(
      '招架 ' + game.parries + ' 次     ·     震退 ' + game.blasts + ' 次     ·     余血 ' + game.player.hp,
      640,
      top + 165,
      19,
      paper,
    )
    text(
      lost
        ? '看预警条，提前量很短时按空格再反踢'
        : won
          ? '白岚登顶，山谷里只剩铃声。'
          : '下一关体力回满，风铃重新积累',
      640,
      top + 211,
      17,
      gold,
    )
    button('ENTER    ' + (lost ? '再战本关' : won ? '再闯三关' : '进入下一关'), t, top + 271)
    text('R   从首关重开', 640, top + 333, 16)
  }
}
export function render(game: Duel, time: number, mute: boolean) {
  c.lineJoin = 'round'
  c.lineCap = 'round'
  landscape(game.stage, time)
  local(Math.sin(time * 2) * game.shake, 0)
  const t = game.screen === 'title' ? time : game.frame
  drawFighter(game.enemy, game.stage + 1, t, game.armor)
  drawFighter(game.player, 0, t)
  const occupied: number[] = []
  for (const s of game.signals.slice(-3)) {
    const age = s.start - s.life
    const col = s.kind === 'parry' || s.kind === 'cast' ? mint : gold
    c.globalAlpha = Math.min(1, s.life / 9)
    if (s.kind !== 'miss' && age < 14) {
      local(s.x, 457, 1)
      for (let i = 0; i < 11; i++) {
        c.rotate(6.283 / 11)
        const r = 16 + age * 6
        path(i % 2 ? paper : col, [-6, r, 0, r + 22 + (i % 3) * 18, 4, r])
      }
      end()
    }
    const x = Math.max(94, Math.min(1186, s.x)),
      y = s.y - age * 1.6
    let baseline = y
    while (occupied.some((prev) => Math.abs(prev - baseline) < 36)) baseline -= 36
    occupied.push(baseline)
    plaque(x, baseline, Math.max(77, s.text.length * 22), 34, '#131a2dd9')
    text(s.text, x, baseline, 25, col)
    c.globalAlpha = 1
  }
  end()
  petals(time)
  if (game.screen === 'title') title(time)
  else bar(game)
  controls(mute)
  if (!['fight', 'title'].includes(game.screen)) panel(game, time)
}
