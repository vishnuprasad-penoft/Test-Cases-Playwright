import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const moduleSlug = (process.argv[2] || '').trim()
const workspaceRoot = process.cwd()

if (!moduleSlug) {
  console.error('Usage: npm run testcases:module -- <module-name>')
  console.error('Example: npm run testcases:module -- domains')
  process.exit(1)
}

const moduleDir = path.resolve(workspaceRoot, 'pLaywright', moduleSlug)
if (!fs.existsSync(moduleDir)) {
  console.error(
    `Module folder not found: pLaywright/${moduleSlug}. Create it first with: npm run testcases:new -- ${moduleSlug}`,
  )
  process.exit(1)
}

const pwCli = path.join(
  workspaceRoot,
  'node_modules',
  '@playwright',
  'test',
  'cli.js',
)

let exitCode = 0
try {
  execFileSync(
    process.execPath,
    [pwCli, 'test', '-c', 'playwright.config.js', `pLaywright/${moduleSlug}`],
    {
      cwd: workspaceRoot,
      stdio: 'inherit',
      env: process.env,
    },
  )
} catch (err) {
  exitCode = err.status || 1
}

process.exit(exitCode)
