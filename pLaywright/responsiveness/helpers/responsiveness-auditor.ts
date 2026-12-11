import * as fs from 'node:fs';
import * as path from 'node:path';
import { Browser, BrowserContext, expect, Page, TestInfo } from '@playwright/test';
import { ResponsiveDevicePreset } from './device-presets';

export interface RouteSourceMeta {
  route: string;
  pageName: string;
  filePath: string;
  expectedSections: string[];
}

export interface ResponsiveFinding {
  preset: string;
  route: string;
  pageName: string;
  filePath: string;
  section: string;
  component: string;
  element: string;
  issueType:
    | 'horizontal-overflow'
    | 'icon-broken'
    | 'icon-clipped'
    | 'icon-overlap'
    | 'touch-target-small'
    | 'text-clipped'
    | 'element-overlap'
    | 'modal-overflow'
    | 'animation-stutter'
    | 'header-clock-rule';
  details: string;
}

const REPO_ROOT = fs.existsSync(path.resolve(process.cwd(), 'playwright.config.js'))
  ? process.cwd()
  : path.resolve(process.cwd(), '..');

export const ARTIFACT_ROOT = path.join(REPO_ROOT, '.playwright', 'results', 'responsiveness');

export async function createPresetContext(
  browser: Browser,
  preset: ResponsiveDevicePreset,
  testInfo: TestInfo,
  storageStatePath?: string,
): Promise<{ context: BrowserContext; page: Page; videoDir: string }> {
  const safeName = `${preset.id}-${testInfo.title.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 48)}`;
  const videoDir = path.join(ARTIFACT_ROOT, 'videos', safeName);
  fs.mkdirSync(videoDir, { recursive: true });

  const viewport = preset.contextOptions.viewport ?? { width: 393, height: 852 };
  const context = await browser.newContext({
    ...preset.contextOptions,
    ...(storageStatePath ? { storageState: storageStatePath } : {}),
    recordVideo: {
      dir: videoDir,
      size: viewport,
    },
  });
  const page = await context.newPage();
  return { context, page, videoDir };
}

export async function captureResponsiveScreenshot(
  page: Page,
  testInfo: TestInfo,
  preset: ResponsiveDevicePreset,
  label: string,
): Promise<string> {
  const shotDir = path.join(ARTIFACT_ROOT, 'screenshots', preset.id);
  fs.mkdirSync(shotDir, { recursive: true });
  const fileName = `${label.replace(/[^a-z0-9-_]+/gi, '_')}.png`;
  const fullPath = path.join(shotDir, fileName);
  const buffer = await page.screenshot({ path: fullPath, fullPage: false });
  await testInfo.attach(`${preset.label} — ${label}`, {
    body: buffer,
    contentType: 'image/png',
  });
  return fullPath;
}

export async function finalizePresetVideo(
  context: BrowserContext,
  page: Page,
  testInfo: TestInfo,
  preset: ResponsiveDevicePreset,
): Promise<void> {
  const video = page.video();
  await context.close();
  if (video) {
    const videoPath = await video.path().catch(() => null);
    if (videoPath && fs.existsSync(videoPath)) {
      await testInfo.attach(`${preset.label} — screenrecording`, {
        path: videoPath,
        contentType: 'video/webm',
      });
    }
  }
}

/**
 * Deep DOM, icon (<svg>), overflow, touch-target, and Header LiveClock audit.
 * Returns structured findings with exact page, file, section, component, and icon info.
 */
export async function auditResponsivePage(
  page: Page,
  preset: ResponsiveDevicePreset,
  meta: RouteSourceMeta,
): Promise<ResponsiveFinding[]> {
  const rawFindings = await page.evaluate(
    ({ presetLabel, viewportWidth, category }) => {
      const issues: Array<{
        section: string;
        component: string;
        element: string;
        issueType: string;
        details: string;
      }> = [];

      const isVisible = (el: Element): boolean => {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          return false;
        }
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };

      const inferSection = (el: Element): { section: string; component: string } => {
        if (el.closest('header')) return { section: 'Header', component: 'Header.jsx / MobileHeaderPortal.jsx' };
        if (el.closest('aside, nav[aria-label*="sidebar" i]'))
          return { section: 'Sidebar Drawer', component: 'Sidebar.jsx' };
        if (el.closest('[role="dialog"]')) {
          const isBottomSheet =
            el.closest('[role="dialog"]')?.className?.toString().includes('rounded-t') ||
            el.closest('[role="dialog"]')?.getBoundingClientRect().bottom >= window.innerHeight - 8;
          return {
            section: isBottomSheet ? 'Bottom Sheet / Modal' : 'Modal Dialog',
            component: 'Modal.jsx / DetailsSearchFilter.jsx',
          };
        }
        if (el.closest('.no-scrollbar.overflow-x-auto'))
          return { section: 'KPI Cards Strip', component: 'KpiSection.jsx / KpiCard.jsx' };
        if (el.closest('[role="tablist"]')) return { section: 'Tabs Bar', component: 'Tabs.jsx' };
        if (el.closest('table')) return { section: 'Data Table', component: 'Table.jsx' };
        if (el.closest('.pagination-container')) return { section: 'Table Pagination', component: 'Table.jsx' };
        return { section: 'Main Content', component: 'Page Layout' };
      };

      const describeElement = (el: Element): string => {
        const tag = el.tagName.toLowerCase();
        const aria = el.getAttribute('aria-label');
        const title = el.getAttribute('title');
        const id = el.getAttribute('id');
        const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        const cls = (el.getAttribute('class') || '').split(/\s+/).slice(0, 3).join('.');
        return `<${tag}${id ? `#${id}` : ''}${cls ? `.${cls}` : ''}>${aria ? ` aria="${aria}"` : ''}${title ? ` title="${title}"` : ''}${text ? ` "${text}"` : ''}`;
      };

      // 1. Document horizontal overflow check
      const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
      if (docOverflow > 2) {
        const culprits: string[] = [];
        const all = Array.from(document.body.querySelectorAll('*'));
        for (const el of all) {
          if (!isVisible(el)) continue;
          // Skip intentional horizontal scrollers (KPI strip, table wrapper, tabs)
          if (el.closest('.overflow-x-auto, .overflow-auto')) continue;
          const r = el.getBoundingClientRect();
          if (r.right > window.innerWidth + 3) {
            culprits.push(`${describeElement(el)} (right=${Math.round(r.right)} > ${window.innerWidth})`);
            if (culprits.length >= 3) break;
          }
        }
        issues.push({
          section: 'Page Viewport',
          component: 'Root / Layout Container',
          element: culprits.join(' | ') || 'document.documentElement',
          issueType: 'horizontal-overflow',
          details: `[${presetLabel}] Horizontal overflow of ${docOverflow}px (scrollWidth=${document.documentElement.scrollWidth}, innerWidth=${window.innerWidth}).`,
        });
      }

      // 2. Header LiveClock responsive rule (< 1024px must be hidden)
      if (viewportWidth < 1024) {
        const headerEl = document.querySelector('header');
        if (headerEl) {
          const clockCandidate = Array.from(headerEl.querySelectorAll('div')).find(
            (d) => (d.innerText || '').includes('|') && isVisible(d),
          );
          if (clockCandidate) {
            issues.push({
              section: 'Header',
              component: 'Header.jsx (LiveClock)',
              element: describeElement(clockCandidate),
              issueType: 'header-clock-rule',
              details: `[${presetLabel}] LiveClock date/time is visible at width=${viewportWidth}px (<1024px). Expected hidden on mobile & tablet.`,
            });
          }
        }
      }

      // 3. Icon (<svg>) integrity check: size, clipping, distortion, and parent button touch target
      const svgs = Array.from(document.querySelectorAll('svg'));
      for (const svg of svgs) {
        if (!isVisible(svg)) continue;
        const rect = svg.getBoundingClientRect();
        const { section, component } = inferSection(svg);
        const parentBtn = svg.closest('button, a, [role="button"]');
        const iconName =
          svg.getAttribute('aria-label') ||
          svg.getAttribute('data-lucide') ||
          parentBtn?.getAttribute('aria-label') ||
          parentBtn?.getAttribute('title') ||
          (parentBtn?.textContent || '').trim().slice(0, 30) ||
          svg.getAttribute('class') ||
          'unnamed-svg-icon';

        if (rect.width < 8 || rect.height < 8) {
          issues.push({
            section,
            component,
            element: `Icon(${iconName})`,
            issueType: 'icon-broken',
            details: `Icon "${iconName}" collapsed to ${Math.round(rect.width)}x${Math.round(rect.height)}px.`,
          });
        }

        if (rect.right > window.innerWidth + 2 || rect.left < -2) {
          if (!svg.closest('.overflow-x-auto, .overflow-auto')) {
            issues.push({
              section,
              component,
              element: `Icon(${iconName})`,
              issueType: 'icon-clipped',
              details: `Icon "${iconName}" overflows viewport (left=${Math.round(rect.left)}, right=${Math.round(rect.right)}, vw=${window.innerWidth}).`,
            });
          }
        }

        if (parentBtn && isVisible(parentBtn)) {
          const btnRect = parentBtn.getBoundingClientRect();
          if (
            rect.right > btnRect.right + 3 ||
            rect.left < btnRect.left - 3 ||
            rect.bottom > btnRect.bottom + 3 ||
            rect.top < btnRect.top - 3
          ) {
            issues.push({
              section,
              component,
              element: `Icon(${iconName}) inside ${describeElement(parentBtn)}`,
              issueType: 'icon-clipped',
              details: `Icon "${iconName}" extends outside parent button bounds (${Math.round(btnRect.width)}x${Math.round(btnRect.height)}).`,
            });
          }

          // Check small touch target only on standalone icon-only buttons on mobile
          const hasText = (parentBtn.textContent || '').trim().length > 0;
          if (
            category === 'mobile' &&
            !hasText &&
            (btnRect.width < 24 || btnRect.height < 24)
          ) {
            issues.push({
              section,
              component,
              element: `IconButton(${iconName})`,
              issueType: 'touch-target-small',
              details: `Icon-only button "${iconName}" touch target too small (${Math.round(btnRect.width)}x${Math.round(btnRect.height)}px < 24px).`,
            });
          }
        }
      }

      // 4. Open Modal / Bottom Sheet viewport containment check
      const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
      for (const dialog of dialogs) {
        if (!isVisible(dialog)) continue;
        const dRect = dialog.getBoundingClientRect();
        if (dRect.right > window.innerWidth + 2 || dRect.left < -2 || dRect.height > window.innerHeight + 2) {
          issues.push({
            section: 'Modal / Bottom Sheet',
            component: 'Modal.jsx',
            element: describeElement(dialog),
            issueType: 'modal-overflow',
            details: `Dialog exceeds viewport (${Math.round(dRect.width)}x${Math.round(dRect.height)} vs ${window.innerWidth}x${window.innerHeight}).`,
          });
        }
      }

      // 5. Scrollable <main> bottom pagination clearance check (mobile & tablet)
      const mainContainer = document.querySelector('main[data-scroll-container]');
      const paginationFooter = document.querySelector('[data-table-root]');
      if (mainContainer && paginationFooter && isVisible(paginationFooter)) {
        const prevScroll = mainContainer.scrollTop;
        mainContainer.scrollTop = mainContainer.scrollHeight;
        const rowsLabel = Array.from(paginationFooter.querySelectorAll('span')).find((s) =>
          s.textContent?.includes('Rows per page'),
        );
        const pagContainer = rowsLabel?.closest('div.border-t, div.border') || null;
        if (pagContainer && isVisible(pagContainer)) {
          const pRect = pagContainer.getBoundingClientRect();
          if (pRect.bottom > window.innerHeight + 1) {
            issues.push({
              section: 'Table Pagination',
              component: 'AdminLayout.jsx / Pagination.jsx',
              element: describeElement(pagContainer),
              issueType: 'modal-overflow',
              details: `Table pagination clipped at bottom (bottom=${Math.round(pRect.bottom)} > viewportHeight=${window.innerHeight}).`,
            });
          }
          if (pagContainer.scrollWidth > window.innerWidth + 2) {
            issues.push({
              section: 'Table Pagination',
              component: 'Pagination.jsx',
              element: describeElement(pagContainer),
              issueType: 'horizontal-overflow',
              details: `Pagination buttons overflowed horizontally (${pagContainer.scrollWidth}px > ${window.innerWidth}px).`,
            });
          }
        }
        mainContainer.scrollTop = prevScroll;
      }

      return issues;
    },
    {
      presetLabel: preset.label,
      viewportWidth: preset.contextOptions.viewport?.width ?? 393,
      category: preset.category,
    },
  );

  return rawFindings.map((f) => ({
    preset: preset.label,
    route: meta.route,
    pageName: meta.pageName,
    filePath: meta.filePath,
    section: f.section,
    component: f.component,
    element: f.element,
    issueType: f.issueType as ResponsiveFinding['issueType'],
    details: f.details,
  }));
}

/**
 * Measures animation / interaction smoothness by sampling requestAnimationFrame deltas
 * while executing an interaction (e.g. KPI auto-scroll, drawer open, bottom sheet drag).
 */
export async function measureInteractionSmoothness(
  page: Page,
  action: () => Promise<void>,
  maxAllowedStutterMs = 220,
): Promise<{ maxFrameDeltaMs: number; avgFrameDeltaMs: number; stuttered: boolean }> {
  await page.evaluate(() => {
    const win = window as unknown as {
      __qaFrameDeltas?: number[];
      __qaRafActive?: boolean;
    };
    win.__qaFrameDeltas = [];
    win.__qaRafActive = true;
    let last = performance.now();
    const tick = (now: number) => {
      if (!win.__qaRafActive) return;
      win.__qaFrameDeltas!.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  await action();
  await page.waitForTimeout(350);

  const stats = await page.evaluate(() => {
    const win = window as unknown as {
      __qaFrameDeltas?: number[];
      __qaRafActive?: boolean;
    };
    win.__qaRafActive = false;
    const deltas = win.__qaFrameDeltas || [];
    if (!deltas.length) return { maxFrameDeltaMs: 0, avgFrameDeltaMs: 0 };
    const maxFrameDeltaMs = Math.max(...deltas);
    const avgFrameDeltaMs = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    return { maxFrameDeltaMs, avgFrameDeltaMs };
  });

  return {
    ...stats,
    stuttered: stats.maxFrameDeltaMs > maxAllowedStutterMs,
  };
}

/**
 * Stress-tests KpiSection mobile auto-scroll cue & touch horizontal swipe.
 */
export async function auditKpiSectionMobile(
  page: Page,
  preset: ResponsiveDevicePreset,
  meta: RouteSourceMeta,
): Promise<ResponsiveFinding[]> {
  const findings: ResponsiveFinding[] = [];
  const kpiStrip = page.locator('.no-scrollbar.overflow-x-auto').first();
  if (!(await kpiStrip.isVisible().catch(() => false))) {
    findings.push({
      preset: preset.label,
      route: meta.route,
      pageName: meta.pageName,
      filePath: meta.filePath,
      section: 'KPI Cards Strip',
      component: 'KpiSection.jsx',
      element: '.no-scrollbar.overflow-x-auto',
      issueType: 'icon-broken',
      details: 'Expected mobile KpiSection horizontal scroll container was not visible.',
    });
    return findings;
  }

  // Verify cards exist & perform touch/pointer horizontal swipe
  const box = await kpiStrip.boundingBox();
  if (box && box.width > 60) {
    const { maxFrameDeltaMs, stuttered } = await measureInteractionSmoothness(page, async () => {
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.8, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.2, y, { steps: 10 });
      await page.mouse.up();
    });
    if (stuttered) {
      findings.push({
        preset: preset.label,
        route: meta.route,
        pageName: meta.pageName,
        filePath: meta.filePath,
        section: 'KPI Cards Strip',
        component: 'KpiSection.jsx',
        element: '.no-scrollbar.overflow-x-auto',
        issueType: 'animation-stutter',
        details: `KPI horizontal swipe / auto-scroll animation stuttered (maxFrameDelta=${Math.round(maxFrameDeltaMs)}ms).`,
      });
    }
  }

  return findings;
}

export function formatFindingsReport(findings: ResponsiveFinding[]): string {
  return findings
    .map(
      (f, idx) =>
        `${idx + 1}. [${f.preset}] ${f.pageName} (${f.route})\n` +
        `   File: ${f.filePath}\n` +
        `   Section: ${f.section} | Component: ${f.component}\n` +
        `   Element/Icon: ${f.element}\n` +
        `   Issue (${f.issueType}): ${f.details}`,
    )
    .join('\n\n');
}

export function assertNoResponsiveFindings(findings: ResponsiveFinding[]): void {
  if (findings.length > 0) {
    expect(findings, `Responsive layout/icon/animation failures:\n\n${formatFindingsReport(findings)}`).toEqual([]);
  }
}
