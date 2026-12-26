import { start } from '../../starter/server.mjs'
import { chromium } from 'playwright-core'
import { log, output } from './driver.mjs'
import assert from 'node:assert/strict'
const server = await start(),
  browser = await chromium.launch()
try {
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    // Observe only the text actually drawn on the lab's canvas.
    const original = CanvasRenderingContext2D.prototype.fillText
    window.labels = {}
    CanvasRenderingContext2D.prototype.fillText = function (label, ...args) {
      if (label.includes('X =')) window.labels.x = Number(label.split('X = ')[1])
      if (label.startsWith('风铃擂台')) window.labels.scene = Number(label.slice(-1))
      return original.call(this, label, ...args)
    }
  })
  await p.goto('http://127.0.0.1:' + server.address().port)
  await p.waitForFunction(() => window.labels.x === 346)
  const read = () => p.evaluate(() => window.labels)
  const entries = [{ action: 'load', expected: { x: 346, scene: 1 }, actual: await read() }]
  await p.keyboard.down('d')
  await p.waitForFunction(() => window.labels.x >= 460)
  await p.keyboard.up('d')
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => window.labels.scene === 2)
  entries.push({ action: 'D until x>=460, Enter', expected: 'x>=460 scene=2', actual: await read() })
  await p.screenshot({ path: output + '/starter.png' })
  await p.keyboard.press('r')
  await p.waitForFunction(() => window.labels.x === 346)
  entries.push({ action: 'R', expected: { x: 346, scene: 2 }, actual: await read() })
  log('starter', entries)
  assert.deepEqual(entries[0].actual, entries[0].expected)
  assert.deepEqual(entries[2].actual, entries[2].expected)
  assert.deepEqual(errors, [])
  console.log('PASS S01', entries)
} finally {
  await browser.close()
  server.close()
}
