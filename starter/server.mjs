import { createServer } from 'node:http'
import { copyFileSync, readFile } from 'node:fs'
import { fileURLToPath } from 'node:url'

export async function start(port = 0) {
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0]
    const file = path === '/' ? 'index.html' : path.slice(1)
    if (!/^(index\.html|[a-z]+\.js)$/.test(file)) return res.writeHead(404).end()
    readFile(new URL('./dist/' + file, import.meta.url), (error, data) => {
      if (error) return res.writeHead(404).end()
      res
        .writeHead(200, {
          'Content-Type': (file.endsWith('js') ? 'text/javascript' : 'text/html') + '; charset=utf-8',
          'Cache-Control': 'no-store',
        })
        .end(data)
    })
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok))
  console.log('http://127.0.0.1:' + server.address().port + '/')
  return server
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'build') copyFileSync('index.html', 'dist/index.html')
  else await start(Number(process.env.PORT || 35330))
}
