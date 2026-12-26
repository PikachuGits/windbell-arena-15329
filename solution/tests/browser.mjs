import assert from 'node:assert/strict'
import { run, log } from './driver.mjs'
import { rounds, sequence } from './routes.mjs'

await run(async ({ p, url, snap, shot }) => {
  // Freeze only external time. Production simulation, inputs and drawing all run.
  await p.addInitScript(() => {
    let now = 0,
      callbacks = []
    performance.now = () => now
    window.requestAnimationFrame = (fn) => callbacks.push(fn)
    window.advance = (count) => {
      while (count-- > 0) {
        now += 1000 / 60
        const batch = callbacks
        callbacks = []
        batch.forEach((fn) => fn(now))
      }
    }
  })
  await p.goto(url)
  const events = []
  const tick = (n) => p.evaluate((n) => window.advance(n), n)
  const input = async (code, action = 'press') => {
    const { frame, stage } = await snap()
    events.push({ frame, stage, action, code })
    await p.keyboard[action](code)
  }
  const check = async (id, expected, picture) => {
    const actual = await snap()
    events.push({ id, expected, actual })
    log('browser', events)
    assert.partialDeepStrictEqual(actual, expected, id + ' ' + JSON.stringify(actual))
    console.log(id, actual.stage, actual.frame, actual.screen, actual.p.hp, actual.e.hp)
    if (picture) await shot(picture)
    return actual
  }
  await tick(1)
  await check('B01', { screen: 'title' })
  await input('Enter')
  await tick(1)
  await input('z')
  await tick(1)
  await input('l')
  await tick(1)
  await check('B02', { frame: 2, bells: 0, blasts: 0, p: { pose: 'idle' }, events: ['需三铃'] })
  await input('p')
  await tick(1)
  await input('j')
  await tick(85)
  await check('B03', { screen: 'pause', frame: 2, p: { pose: 'idle' } })
  await input('p')
  await tick(2)
  await check('B04', { screen: 'fight', frame: 3 })
  const fresh = {
    stage: 1,
    screen: 'fight',
    parries: 0,
    blasts: 0,
    bells: 0,
    frame: 0,
    freeze: 0,
    cooldown: 0,
    p: { hp: 100, x: 346, pose: 'idle' },
    e: { hp: 80, x: 934, pose: 'idle' },
    seed: 15329,
    events: [],
  }
  const reset = async () => {
    await input('r')
    await tick(1)
  }
  await reset()
  await tick(195)
  await input('Space', 'down')
  await tick(11)
  await check('B05', { frame: 206, bells: 0, p: { hp: 96 }, events: ['格挡 −4'] }, 'block')
  await input('Space', 'up')
  await reset()
  await tick(201)
  await input('Shift')
  await tick(5)
  await check('B06', { frame: 206, p: { iframes: true, hp: 100 }, e: { pose: 'kick', age: 40 } }, 'dodge')
  await reset()
  await tick(165)
  await input('j')
  await tick(6)
  await check('B07', { frame: 171, e: { hp: 80 }, p: { pose: 'jab', age: 5 } })
  await tick(1)
  await check('B08', { frame: 172, e: { hp: 71 }, p: { pose: 'jab', age: 6 } }, 'jab')
  await reset()
  await tick(1176)
  await check('B09', { frame: 1176, screen: 'lost', p: { hp: 0 } }, 'lost')
  await input('Enter')
  await tick(1)
  await check('B10', fresh, 'restart')
  // Recreate the seven-bell example entirely through keyboard play.
  let previous = 0
  for (const after of [199, 314, 420, 531, 644, 755, 867, 992]) {
    await tick(after - previous)
    await input('Space', 'down')
    await tick(7)
    await input('Space', 'up')
    previous = after + 7
  }
  await tick(11)
  await check('B12', { frame: 1010, parries: 8, bells: 7 }, 'full')
  await input('l')
  await tick(40)
  await check('B13', { frame: 1050, bells: 4, blasts: 1 })
  await input('l')
  await tick(30)
  await check('B14', { frame: 1080, bells: 1, blasts: 2, e: { hp: 32, x: 830.21 } }, 'remainder')
  await reset()
  await check('B15', fresh)
  for (const [index, round] of rounds.entries()) {
    const stage = index + 1
    if (stage === 2) {
      await tick(1350)
      await check('B16', { stage: 2, screen: 'lost', p: { hp: 0 } })
      await input('Enter')
      await tick(1)
      await check('B17', {
        stage: 2,
        screen: 'fight',
        frame: 0,
        p: { hp: 100 },
        e: { hp: 100 },
        bells: 0,
        seed: 15330,
      })
    }
    let cursor = 0
    const go = async (frame) => {
      assert.ok(frame >= cursor)
      await tick(frame - cursor)
      cursor = frame
    }
    for (const [f, key, action] of sequence(round)) {
      await go(f)
      const state = await snap()
      assert.equal(state.frame, f)
      if (f === round.guards[0]) {
        await check('C' + stage + '-cue', { stage, armor: stage > 1, e: { pose: 'kick' } }, 'cue-' + stage)
      }
      await input(key, action)
      if (stage === 1 && f === 206) await check('C1-parry', { parries: 1, bells: 1, p: { hp: 100 } }, 'parry')
      if (stage === 1 && f === 213) {
        await go(229)
        await check('C1-kick', { e: { hp: 63 } }, 'kick')
      }
      if (stage === 1 && f === 402) {
        await go(412)
        await check('C1-burst', { blasts: 1, bells: 0, e: { hp: 22 } }, 'burst')
      }
    }
    await go(round.end)
    await check(
      'C' + stage + '-end',
      {
        stage,
        frame: round.end,
        screen: stage === 3 ? 'won' : 'clear',
        p: { hp: round.hp },
        e: { hp: 0 },
        parries: round.guards.length,
        blasts: round.blasts,
      },
      'clear-' + stage,
    )
    await input('Enter')
    await tick(1)
  }
  await check('B11', fresh)
  console.log('PASS controlled Chromium')
})
