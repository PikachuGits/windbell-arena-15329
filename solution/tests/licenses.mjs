// Inspect lockfiles and the third-party manifests inside installed tools.
// No npm registry or third-party code is needed by the shipped browser app.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { log } from './driver.mjs'

const read = (file) => readFileSync(file, 'utf8')
const packages = []
for (const root of ['../starter', '.']) {
  const lock = JSON.parse(read(root + '/package-lock.json'))
  const direct = lock.packages[''].devDependencies
  for (const [path, record] of Object.entries(lock.packages)) {
    if (!path) continue
    const installed = JSON.parse(read(root + '/' + path + '/package.json'))
    assert.equal(installed.version, record.version)
    assert.equal(installed.license, 'Apache-2.0')
    assert.equal(record.version, direct[installed.name])
    const license = read(root + '/' + path + (installed.name === 'typescript' ? '/LICENSE.txt' : '/LICENSE'))
    assert.match(license, /Apache License/i)
    packages.push({
      root,
      name: installed.name,
      author: installed.author,
      source: record.resolved,
      license: installed.license,
      version: record.version,
      integrity: record.integrity,
    })
  }
}
assert.equal(packages.length, 3)
const notices = {}
for (const file of [
  'typescript/ThirdPartyNoticeText.txt',
  'playwright-core/NOTICE',
  'playwright-core/ThirdPartyNotices.txt',
  'playwright-core/lib/utilsBundle.js.LICENSE',
  'playwright-core/lib/serverRegistry.js.LICENSE',
  'playwright-core/lib/webp_codec.LICENSE',
]) {
  const content = read('node_modules/' + file)
  const bundled = []
  for (const [, name, url] of content.matchAll(/^- (\S+) \(([^)]+)\)/gm)) {
    const part = content.split('%% ' + name + ' NOTICES')[1]?.split('END OF ' + name)[0]
    assert.ok(part, name)
    const body = part.replace(/\s+/g, ' ')
    const family = /Blue Oak/.test(body)
      ? 'BlueOak-1.0.0'
      : /declared licenses: MIT/.test(body)
        ? 'MIT (declaration only)'
        : /permission is hereby granted, free of charge/i.test(body)
          ? 'MIT-style'
          : /permission to use, copy, modify, and\/or distribute/i.test(body)
            ? 'ISC-style'
            : /redistribution and use in source and binary forms/i.test(body)
              ? 'BSD-style'
              : 'review'
    assert.notEqual(family, 'review', name)
    bundled.push({ name, url, family })
  }
  notices[file] = { sha256: createHash('sha256').update(content).digest('hex'), bundled }
}
log('dependencies', { packages, notices })
console.log(
  'PASS A01 verified',
  packages.length,
  'direct entries, bundled notices',
  Object.values(notices).map((v) => v.bundled.length),
)
