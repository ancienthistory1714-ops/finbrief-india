import {createServer} from 'node:http'
import app from './app.mjs'

const port = Number(process.env.PORT || 8787)
const origin = 'http://127.0.0.1:' + port
createServer(async (req, res) => {
  if (req.method !== 'GET' || req.headers.host !== '127.0.0.1:' + port) {
    res.writeHead(403).end()
    return
  }
  try {
    const response = await app.fetch(new Request(origin + req.url))
    res.writeHead(response.status, {
      ...Object.fromEntries(response.headers),
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
    })
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch {
    res.writeHead(500).end('Unable to load Finbrief')
  }
}).listen(port, '127.0.0.1', () => console.log('Finbrief India · ' + origin))
