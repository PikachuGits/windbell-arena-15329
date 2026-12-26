import { chromium } from 'playwright-core'
import { start } from '../server.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

export const output = process.env.OUTPUT || 'reports'
mkdirSync(output, { recursive: true })
export function log(name, data) {
  const body = JSON.stringify(data, null, 2) + '\n'
  writeFileSync(output + '/' + name + '.json', body)
}
export async function run(test) {
  const server = await start(),
    browser = await chromium.launch()
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const url = 'http://127.0.0.1:' + server.address().port
    const snap = () => p.evaluate(() => window.readDuel())
    const shot = (name) => p.screenshot({ path: output + '/' + name + '.png' })
    console.log('Node', process.version, 'Chromium', browser.version())
    await test({ p, url, snap, shot })
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
    server.close()
  }
}
