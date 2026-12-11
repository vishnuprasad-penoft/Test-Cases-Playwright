import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [, , rootArg, hostArg = '127.0.0.1', portArg = '5505'] = process.argv
const root = path.resolve(rootArg || process.cwd())
const port = Number(portArg) || 5505

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.zip': 'application/zip',
  '.md': 'text/markdown; charset=utf-8',
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
  const relPath =
    urlPath === '/'
      ? '.playwright/qa-portal/index.html'
      : urlPath.replace(/^\/+/, '')
  const filePath = path.resolve(root, relPath)
  if (!filePath.startsWith(root) || !fs.existsSync(filePath)) {
    res.statusCode = 404
    res.end('Not found')
    return
  }
  const finalPath = fs.statSync(filePath).isDirectory()
    ? path.join(filePath, 'index.html')
    : filePath
  if (!fs.existsSync(finalPath)) {
    res.statusCode = 404
    res.end('Not found')
    return
  }
  const ext = path.extname(finalPath).toLowerCase()
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream')
  fs.createReadStream(finalPath).pipe(res)
})

server.listen(port, hostArg)
