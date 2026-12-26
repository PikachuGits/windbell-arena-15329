// Distances in canvas pixels, time in 60 Hz ticks. No wall clock or DOM here.
export const SEED = 15329
export const rivals = [
  {
    name: '鸦羽',
    arena: '霞照峰',
    hp: 80,
    speed: 3.3,
    lead: 27,
    delay: 36,
    tip: '预警条剩绿色时按空格，招架后按 K',
  },
  { name: '金狩', arena: '琉璃渡', hp: 100, speed: 4, lead: 22, delay: 22, tip: '金光重腿有霸体，先架再反击' },
  {
    name: '赤角',
    arena: '烬月台',
    hp: 120,
    speed: 4.6,
    lead: 18,
    delay: 10,
    tip: '留意快慢招变换，满三铃用 L 打断',
  },
]
export type Strike = 'jab' | 'kick' | 'burst'
export type Pose = Strike | 'idle' | 'guard' | 'stun' | 'dodge' | 'down'
export const moves = {
  // range is front edge of hitbox, measured from attacker's center
  jab: { wind: 6, live: 4, recovery: 13, range: 124, damage: 9, chip: 2, push: 23 },
  kick: { wind: 15, live: 5, recovery: 23, range: 167, damage: 17, chip: 4, push: 55 },
  burst: { wind: 3, live: 8, recovery: 16, range: 338, damage: 24, chip: 6, push: 188 },
}
export const PARRY = 10,
  HALF = 38,
  LEFT = 92,
  RIGHT = 1188
export function spend(stock: number) {
  return Number.isSafeInteger(stock) && stock >= 3 && stock <= 7 ? stock - 3 : null
}
export type Fighter = {
  x: number
  hp: number
  max: number
  pose: Pose
  age: number
  duration: number
  wind: number
  connected: boolean
  velocity: number
  walking: boolean
  flash: number
}
function spawn(x: number, max: number): Fighter {
  return {
    x,
    hp: max,
    max,
    pose: 'idle',
    age: 0,
    duration: 0,
    wind: 0,
    connected: false,
    velocity: 0,
    walking: false,
    flash: 0,
  }
}
export function strike(p: Pose): p is Strike {
  return p === 'jab' || p === 'kick' || p === 'burst'
}
function act(f: Fighter, pose: Pose, duration = 0, wind = 0) {
  f.pose = pose
  f.wind = wind
  f.duration = duration
  f.age = 0
  f.connected = false
}
function attack(f: Fighter, id: Strike, wind = moves[id].wind, recovery = moves[id].recovery) {
  act(f, id, wind + moves[id].live + recovery, wind)
}
export function invincible(f: Fighter) {
  return (f.pose === 'dodge' && f.age < 14) || (f.pose === 'burst' && f.age < 12)
}
export function active(f: Fighter) {
  return strike(f.pose) && !f.connected && f.age >= f.wind && f.age < f.wind + moves[f.pose].live
}
export type Screen = 'title' | 'fight' | 'pause' | 'lost' | 'clear' | 'won'
export type Signal = { kind: string; x: number; y: number; text: string; life: number; start: number }
export const keyMap: Record<string, string> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyJ: 'jab',
  KeyK: 'kick',
  KeyL: 'burst',
  Space: 'guard',
  ShiftLeft: 'dodge',
  ShiftRight: 'dodge',
  KeyP: 'pause',
  Escape: 'pause',
  KeyR: 'reset',
  Enter: 'enter',
}

export class Duel {
  screen: Screen = 'title'
  stage = 0
  frame = 0
  seed = SEED
  player = spawn(346, 100)
  enemy = spawn(934, 80)
  bells = 0
  parries = 0
  blasts = 0
  cooldown = 0
  wait = 30
  freeze = 0
  shake = 0
  signals: Signal[] = []
  buffer = ''
  ttl = 0
  get rival() {
    return rivals[this.stage]
  }
  get armor() {
    return this.stage > 0 && this.enemy.pose === 'kick' && this.enemy.age < this.enemy.wind + 5
  }
  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  private start(stage: number) {
    Object.assign(this, new Duel())
    this.stage = stage
    this.seed = SEED + stage
    this.screen = 'fight'
    this.enemy = spawn(934, this.rival.hp)
  }
  private event(kind: string, x: number, text: string, y = 360, life = 32) {
    this.signals.push({ kind, x, y, text, life, start: life })
  }
  // Presses are edges, held keys are levels. A new attack can cancel guard,
  // but cannot cancel stun or another attack's recovery.
  private control(held: Set<string>, press: Set<string>) {
    const p = this.player
    if (p.pose === 'guard' && !held.has('guard')) act(p, 'idle')
    if (p.pose !== 'idle' && p.pose !== 'guard') return
    if (this.ttl > 0) {
      const id = this.buffer
      this.ttl = 0
      if (id === 'burst') {
        const next = spend(this.bells)
        if (next === null) this.event('miss', p.x, '需三铃', 315)
        else {
          this.bells = next
          this.blasts++
          attack(p, 'burst')
          this.event('cast', p.x, '震 风', 316)
          return
        }
      }
      if (id === 'dodge' && !this.cooldown) {
        act(p, 'dodge', 24)
        this.cooldown = 51
        return
      }
      if (id === 'jab' || id === 'kick') {
        attack(p, id)
        return
      }
    }
    if (held.has('guard') || press.has('guard')) {
      if (p.pose !== 'guard') act(p, 'guard')
      return
    }
    const dx = Number(held.has('right')) - Number(held.has('left'))
    p.x += dx * 5.4
    p.walking = dx !== 0
  }
  private ai() {
    const e = this.enemy,
      r = this.rival
    if (e.pose !== 'idle') return
    if (this.wait > 0) {
      this.wait--
      return
    }
    const distance = e.x - this.player.x
    if (distance > 145) {
      e.x -= r.speed
      e.walking = true
      return
    }
    const hit = this.random() < 0.35 + this.stage * 0.16 ? 'kick' : 'jab'
    attack(e, hit, r.lead + (hit === 'kick' ? 13 : 0), hit === 'kick' ? 32 - this.stage * 6 : 22 - this.stage * 4)
    this.wait = r.delay + Math.floor(16 * this.random())
  }
  private contact(a: Fighter, b: Fighter, dir: number) {
    if (!strike(a.pose) || !active(a) || invincible(b)) return
    const m = moves[a.pose]
    // Both hurtboxes occupy the same horizontal lane and overlap the attack height.
    if (Math.abs(a.x - b.x) > m.range + HALF) return
    a.connected = true
    const guard = b.pose === 'guard'
    const x = b.x - dir * HALF
    if (guard && b.age < PARRY) {
      const full = this.bells === 7
      this.bells = Math.min(7, this.bells + 1)
      this.parries++
      act(a, 'stun', 36)
      a.velocity = -dir * 2
      this.event('parry', x, full ? '招架  铃满' : '招架  +1 铃')
      this.freeze = 6
      return
    }
    const armored = b === this.enemy && this.armor && a.pose !== 'burst'
    const dmg = guard || armored ? m.chip : m.damage + (dir < 0 ? this.stage * 2 : 0)
    b.hp = Math.max(0, b.hp - dmg)
    b.flash = 7
    if (!guard && !armored) {
      act(b, 'stun', a.pose === 'jab' ? 12 : 21)
      b.velocity = dir * m.push * 0.19
      if (b === this.enemy) this.wait = Math.min(this.wait, 9)
    } else if (guard) b.velocity = dir * 2
    this.shake = guard ? 2 : a.pose === 'jab' ? 4 : 8
    this.freeze = guard ? 2 : a.pose === 'jab' ? 3 : 6
    this.event(guard ? 'block' : 'hit', x, (guard ? '格挡 ' : armored ? '霸体 ' : '') + '−' + dmg)
    if (!b.hp) {
      act(b, 'down')
      this.screen = b === this.player ? 'lost' : this.stage === 2 ? 'won' : 'clear'
      this.freeze = this.shake = 0
    }
  }
  step(held = new Set<string>(), press = new Set<string>()) {
    if (press.has('reset') && this.screen !== 'title') {
      this.start(0)
      return
    }
    if (press.has('pause')) {
      if (this.screen === 'pause') this.screen = 'fight'
      else if (this.screen === 'fight') this.screen = 'pause'
      return
    }
    if (this.screen !== 'fight') {
      if (press.has('enter') && this.screen !== 'pause')
        this.start(this.screen === 'clear' ? this.stage + 1 : this.screen === 'lost' ? this.stage : 0)
      return
    }
    this.frame++
    for (const s of this.signals) s.life--
    this.signals = this.signals.filter((s) => s.life > 0)
    this.shake = Math.max(0, this.shake - 1)
    const key = ['burst', 'dodge', 'kick', 'jab'].find((k) => press.has(k))
    if (key) {
      this.buffer = key
      this.ttl = 7
    }
    if (this.freeze) {
      this.freeze--
      return
    }
    this.cooldown = Math.max(0, this.cooldown - 1)
    const p = this.player,
      e = this.enemy
    for (const f of [p, e]) {
      f.age++
      f.walking = false
      f.flash = Math.max(0, f.flash - 1)
      f.x += f.velocity
      f.velocity *= 0.81
      if (f.duration && f.age >= f.duration) act(f, 'idle')
    }
    this.control(held, press)
    this.ttl = Math.max(0, this.ttl - 1)
    this.ai()
    if (p.pose === 'dodge' && p.age < 13) p.x -= 9
    if (p.pose === 'kick' && p.age >= 10 && p.age < 16) p.x += 4
    if (e.pose === 'kick' && e.age >= e.wind - 6 && e.age < e.wind) e.x -= 4
    p.x = Math.max(LEFT, Math.min(e.x - 102, p.x))
    e.x = Math.min(RIGHT, Math.max(p.x + 102, e.x))
    // Resolve same-tick hits in player order. Armor can still trade.
    this.contact(p, e, 1)
    if (this.screen === 'fight') this.contact(e, p, -1)
  }
  snapshot() {
    const compact = (f: Fighter) => ({
      x: +f.x.toFixed(2),
      hp: f.hp,
      pose: f.pose,
      age: f.age,
      wind: f.wind,
      iframes: invincible(f),
    })
    return {
      screen: this.screen,
      stage: this.stage + 1,
      frame: this.frame,
      seed: this.seed,
      p: compact(this.player),
      e: compact(this.enemy),
      bells: this.bells,
      parries: this.parries,
      blasts: this.blasts,
      cooldown: this.cooldown,
      freeze: this.freeze,
      armor: this.armor,
      events: this.signals.map((s) => s.text),
    }
  }
}
