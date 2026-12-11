import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function getExtensionSearchDirs() {
  const home = os.homedir()
  const dirs = [
    process.env.VSCODE_EXTENSIONS,
    path.join(home, '.vscode', 'extensions'),
    path.join(home, '.vscode-insiders', 'extensions'),
    path.join(home, '.antigravity', 'extensions'),
    path.join(home, '.cursor', 'extensions'),
    path.join(home, '.vscode-oss', 'extensions'),
  ].filter(Boolean)

  return [...new Set(dirs)]
}

/**
 * Finds the installed VS Code Live Server extension folder (ritwickdey.liveserver-*).
 * Returns { installed: boolean, extensionDir: string | null, liveServerPkg: string | null }.
 */
export function detectLiveServerExtension() {
  for (const dir of getExtensionSearchDirs()) {
    if (!fs.existsSync(dir)) continue
    let entries = []
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      continue
    }

    const match = entries
      .filter((e) => e.isDirectory() && /^ritwickdey\.liveserver/i.test(e.name))
      .sort((a, b) => b.name.localeCompare(a.name))[0]

    if (match) {
      const extensionDir = path.join(dir, match.name)
      const liveServerEntry = [
        path.join(extensionDir, 'node_modules', 'live-server', 'index.js'),
        path.join(
          extensionDir,
          'node_modules',
          'live-server',
          'live-server.js',
        ),
      ].find((candidate) => fs.existsSync(candidate))
      return {
        installed: true,
        extensionDir,
        liveServerPkg: liveServerEntry || null,
      }
    }
  }

  return { installed: false, extensionDir: null, liveServerPkg: null }
}

function readLiveServerConfig(workspaceDir) {
  const settingsPath = path.join(workspaceDir, '.vscode', 'settings.json')
  let host = '127.0.0.1'
  let port = 5505

  if (fs.existsSync(settingsPath)) {
    try {
      const raw = fs.readFileSync(settingsPath, 'utf-8')
      const parsed = JSON.parse(raw)
      if (
        typeof parsed['liveServer.settings.host'] === 'string' &&
        parsed['liveServer.settings.host'].trim()
      ) {
        host = parsed['liveServer.settings.host'].trim()
      }
      if (Number.isInteger(parsed['liveServer.settings.port'])) {
        port = parsed['liveServer.settings.port']
      }
    } catch {
      // Fallback to default 127.0.0.1:5505
    }
  }

  return { host, port }
}

function checkUrlReady(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume()
      resolve(res.statusCode >= 200 && res.statusCode < 400)
    })
    req.on('error', () => resolve(false))
    req.setTimeout(800, () => {
      req.destroy()
      resolve(false)
    })
  })
}

async function resolveActiveLiveServerUrl(
  host,
  port,
  workspaceDir,
  relReportPath,
) {
  const normalizedRel = relReportPath.replace(/\\/g, '/').replace(/^\/+/, '')
  const directUrl = `http://${host}:${port}/${normalizedRel}`
  if (await checkUrlReady(directUrl)) {
    return directUrl
  }

  const workspaceFolderName = encodeURIComponent(path.basename(workspaceDir))
  const parentWorkspaceUrl = `http://${host}:${port}/${workspaceFolderName}/${normalizedRel}`
  if (await checkUrlReady(parentWorkspaceUrl)) {
    return parentWorkspaceUrl
  }

  return null
}

function spawnBackgroundLiveServer(liveServerPkg, workspaceDir, host, port) {
  const ignoreDirs = [
    path.join(workspaceDir, 'node_modules'),
    path.join(workspaceDir, '.playwright', 'results'),
    path.join(workspaceDir, '.playwright', '.auth'),
  ]
  const bootstrapScript = [
    'import { createRequire } from "node:module";',
    'const require = createRequire(import.meta.url);',
    `const liveServer = require(${JSON.stringify(liveServerPkg)});`,
    `liveServer.start({ port: ${port}, host: ${JSON.stringify(host)}, root: ${JSON.stringify(workspaceDir)}, open: false, logLevel: 0, ignore: ${JSON.stringify(ignoreDirs)} });`,
  ].join(' ')

  const serverProc = spawn(
    process.execPath,
    ['--input-type=module', '-e', bootstrapScript],
    {
      cwd: workspaceDir,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    },
  )
  serverProc.unref()
}

function spawnFallbackStaticServer(workspaceDir, host, port) {
  const serverFile = path.join(__dirname, 'staticReportServer.mjs')
  const serverProc = spawn(
    process.execPath,
    [serverFile, workspaceDir, host, String(port)],
    {
      cwd: workspaceDir,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    },
  )
  serverProc.unref()
}

function openBrowserUrl(url) {
  const platform = process.platform
  if (platform === 'win32') {
    const child = spawn('cmd', ['/c', 'start', '""', url], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    child.unref()
    return
  }

  const cmd = platform === 'darwin' ? 'open' : 'xdg-open'
  const child = spawn(cmd, [url], {
    detached: true,
    stdio: 'ignore',
  })
  child.unref()
}

/**
 * Opens the generated HTML QA Portal report using VS Code Live Server when installed,
 * or falls back seamlessly to an isolated built-in Node static server on host:port.
 */
export async function openReportInLiveServer({
  workspaceDir = process.cwd(),
  relReportPath = '.playwright/qa-portal/index.html',
} = {}) {
  if (process.env.CI || process.env.PLAYWRIGHT_NO_OPEN === '1') {
    return { opened: false, reason: 'ci-or-disabled' }
  }

  const fullReportPath = path.resolve(workspaceDir, relReportPath)
  if (!fs.existsSync(fullReportPath)) {
    console.warn(`[GrowDesk QA Report] Report file not found: ${fullReportPath}`)
    return { opened: false, reason: 'report-not-found' }
  }

  const { host, port } = readLiveServerConfig(workspaceDir)
  let targetUrl = await resolveActiveLiveServerUrl(
    host,
    port,
    workspaceDir,
    relReportPath,
  )

  const directUrl = `http://${host}:${port}/${relReportPath.replace(/\\/g, '/').replace(/^\/+/, '')}`

  if (!targetUrl) {
    const detection = detectLiveServerExtension()
    if (detection.installed && detection.liveServerPkg) {
      spawnBackgroundLiveServer(
        detection.liveServerPkg,
        workspaceDir,
        host,
        port,
      )
      for (let attempt = 0; attempt < 20; attempt += 1) {
        await new Promise((r) => setTimeout(r, 200))
        if (await checkUrlReady(directUrl)) {
          targetUrl = directUrl
          break
        }
      }
    }

    if (!targetUrl) {
      spawnFallbackStaticServer(workspaceDir, host, port)
      for (let attempt = 0; attempt < 15; attempt += 1) {
        await new Promise((r) => setTimeout(r, 200))
        if (await checkUrlReady(directUrl)) {
          targetUrl = directUrl
          break
        }
      }
    }
  }

  if (!targetUrl) {
    console.warn(
      `[GrowDesk QA Report] Could not reach http://${host}:${port}. Open directly: ${fullReportPath}`,
    )
    return { opened: false, reason: 'server-not-reachable' }
  }

  openBrowserUrl(targetUrl)
  console.warn(`[GrowDesk QA Report] Opened in Live Server: ${targetUrl}`)
  return { opened: true, url: targetUrl }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() === __filename.toLowerCase()
) {
  openReportInLiveServer()
}
