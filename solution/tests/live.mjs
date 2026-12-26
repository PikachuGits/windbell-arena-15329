// Wall-clock play. Read published HUD values, respond via Chromium's keyboard.
import { run, log } from './driver.mjs'
import assert from 'node:assert/strict'

await run(async ({ p, url, snap, shot }) => {
  const started = Date.now(),
    entries = []
  await p.goto(url)
  await p.waitForTimeout(280)
  await shot('title')
  const key = async (code, action = 'press') => {
    entries.push({ ms: Date.now() - started, action, code, before: await snap() })
    await p.keyboard[action](code)
  }
  await key('Enter')
  await key('d', 'down')
  await p.waitForTimeout(320)
  await key('d', 'up')
  await key('p')
  await p.waitForTimeout(95)
  const paused = await snap()
  assert.equal(paused.screen, 'pause')
  assert.ok(paused.p.x > 346)
  await shot('guide')
  await p.waitForTimeout(180)
  assert.deepEqual(await snap(), paused)
  await key('p')
  await p.waitForTimeout(135)
  await key('Shift')
  await p.waitForTimeout(530)
  await key('r')
  let blocking = false,
    lastCast = -100,
    lastKick = -100,
    retries = 0
  while (Date.now() - started < 100000) {
    const state = await snap()
    const { p: me, e, frame, screen, bells, freeze } = state
    if (screen === 'won') break
    if (screen === 'lost' || screen === 'clear') {
      if (screen === 'lost') retries++
      if (blocking) {
        await key('Space', 'up')
        blocking = false
      }
      console.log('live', screen, state.stage, frame, me.hp, state.parries, state.blasts)
      await key('Enter')
      await p.waitForTimeout(120)
      lastKick = lastCast = -100
      continue
    }
    const remaining = e.wind - e.age
    if (blocking && (remaining <= 0 || e.pose === 'stun')) {
      await key('Space', 'up')
      blocking = false
    } else if (!blocking && remaining > 0 && remaining <= 10) {
      await key('Space', 'down')
      blocking = true
    } else if (!blocking && !freeze && me.pose === 'idle' && bells >= 3 && frame - lastCast > 20) {
      await key('l')
      lastCast = frame
    } else if (
      !blocking &&
      !freeze &&
      me.pose === 'idle' &&
      e.pose === 'stun' &&
      e.x - me.x < 201 &&
      frame - lastKick > 36
    ) {
      await key('k')
      lastKick = frame
    }
    await p.waitForTimeout(24)
  }
  const final = await snap()
  log('live', {
    clock: 'native requestAnimationFrame',
    entries,
    elapsedMs: Date.now() - started,
    retries,
    expected: 'won',
    actual: final,
  })
  console.log('live final', final)
  assert.equal(final.screen, 'won')
  await shot('live-win')
})
