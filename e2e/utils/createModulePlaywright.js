import fs from 'node:fs'
import path from 'node:path'

const rawName = process.argv[2]
if (!rawName || rawName.startsWith('-')) {
  console.error('Usage: npm run testcases:new -- <module-name>')
  console.error('Example: npm run testcases:new -- locations')
  process.exit(1)
}

const moduleSlug = rawName
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '')

if (!moduleSlug || moduleSlug === '_shared') {
  console.error('Invalid module name.')
  process.exit(1)
}

const displayModule = moduleSlug
  .split('-')
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(' ')

const playwrightRoot = path.resolve(process.cwd(), 'pLaywright')
const testsDir = path.join(playwrightRoot, moduleSlug, 'tests')
fs.mkdirSync(testsDir, { recursive: true })

const starterSpecPath = path.join(testsDir, `${moduleSlug}.spec.ts`)
if (!fs.existsSync(starterSpecPath)) {
  const prefix = moduleSlug.slice(0, 3).toUpperCase()
  fs.writeFileSync(
    starterSpecPath,
    `import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('${displayModule} Module E2E Suite (Real Backend)', () => {
  test('ADM-${prefix}-01 ${displayModule} page renders cleanly without errors', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-${prefix}-01',
        title: '${displayModule} landing page renders cleanly without console or API errors',
        module: '${displayModule}',
        severity: 'High',
        objective: 'Verify navigating to /admin/console/${moduleSlug} renders heading and loads backend data cleanly.',
        expected: '${displayModule} heading displays without console or API errors.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/${moduleSlug}', async () => {
      await adminPage.goto('/admin/console/${moduleSlug}');
      await expect(adminPage.getByRole('heading', { name: /${displayModule}/i }).first()).toBeVisible({
        timeout: 15000,
      });
    });

    await qa.finalize('${displayModule} landing page verified cleanly using shared root Playwright config.');
  });
});
`,
    'utf8',
  )
}

console.warn(
  `[GrowDesk QA] Module spec folder ready: pLaywright/${moduleSlug}/tests/`,
)
console.warn(
  `[GrowDesk QA] Uses root package.json, root playwright.config.js, and pLaywright/_shared/ helpers.`,
)
console.warn(`Run module: npm run testcases:module -- ${moduleSlug}`)
console.warn(`Run all:    npm run testcases`)
