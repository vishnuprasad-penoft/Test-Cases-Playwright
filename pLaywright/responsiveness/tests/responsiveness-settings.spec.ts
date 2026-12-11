import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';
import { RESPONSIVE_DEVICE_PRESETS } from '../helpers/device-presets';
import {
  assertNoResponsiveFindings,
  auditKpiSectionMobile,
  auditResponsivePage,
  captureResponsiveScreenshot,
  createPresetContext,
  finalizePresetVideo,
  ResponsiveFinding,
  RouteSourceMeta,
} from '../helpers/responsiveness-auditor';

const SETTINGS_ROUTES: RouteSourceMeta[] = [
  {
    route: '/admin/settings/profile',
    pageName: 'ProfileSettingsPage',
    filePath: 'src/modules/admin/settings/profile/pages/ProfileSettingsPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Profile Form', 'Avatar Section'],
  },
  {
    route: '/admin/settings/security',
    pageName: 'SecuritySettingsPage',
    filePath: 'src/modules/admin/settings/security/pages/SecuritySettingsPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Password & MFA Cards'],
  },
  {
    route: '/admin/settings/sessions',
    pageName: 'SessionsSettingsPage',
    filePath: 'src/modules/admin/settings/sessions/pages/SessionsSettingsPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Sessions List'],
  },
  {
    route: '/admin/settings/preferences',
    pageName: 'PreferencesSettingsPage',
    filePath: 'src/modules/admin/settings/preferences/pages/PreferencesSettingsPage.jsx',
    expectedSections: ['MobileHeaderPortal (Reset button)', 'Preferences Form'],
  },
  {
    route: '/admin/settings/notifications',
    pageName: 'NotificationSettingsPage',
    filePath: 'src/modules/admin/settings/notifications/pages/NotificationSettingsPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Notification Toggles'],
  },
  {
    route: '/admin/settings/activity',
    pageName: 'MyActivityPage',
    filePath: 'src/modules/admin/settings/activity/pages/MyActivityPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'ActivityStatsRow (KpiSection)', 'Filter Bottom Sheet', 'Table'],
  },
];

test.describe('Responsiveness — Settings Module (All 6 Pages, Mobile Reset Header, KpiSection & Filter Sheet)', () => {
  for (const preset of RESPONSIVE_DEVICE_PRESETS) {
    test(`RES-SET-${preset.id}: Settings pages, mobile header Reset, KPI auto-scroll & Filter sheet on ${preset.label}`, async ({
      browser,
      adminStoragePath,
    }, testInfo) => {
      const qa = new QARecorder(testInfo, {
        qaId: `RES-SET-${preset.id}`,
        title: `Settings Module Responsiveness on ${preset.label}`,
        module: 'Responsiveness',
        severity: 'High',
        objective: `Audit all 6 Settings pages, Preferences mobile header Reset button, MyActivity KpiSection auto-scroll, and Filter bottom sheet on ${preset.label}.`,
        expected: 'Zero overflow, zero broken icons, mobile Reset button visible in header, and smooth KPI/bottom-sheet interactions.',
      });

      const { context, page } = await createPresetContext(browser, preset, testInfo, adminStoragePath);
      const findings: ResponsiveFinding[] = [];

      try {
        for (const meta of SETTINGS_ROUTES) {
          await qa.step(`Audit ${meta.pageName} (${meta.route}) on ${preset.label}`, async () => {
            await page.goto(meta.route);
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(350);

            findings.push(...(await auditResponsivePage(page, preset, meta)));
            await captureResponsiveScreenshot(page, testInfo, preset, `settings-${meta.pageName}`);

            // PreferencesSettingsPage: mobile header Reset button (< 1024px)
            if (meta.route === '/admin/settings/preferences') {
              const mobileReset = page.locator('header button[aria-label="Reset to default"]').first();
              await expect(mobileReset).toBeVisible({ timeout: 10000 });
            }

            // MyActivityPage: mobile KpiSection + Filter bottom sheet check
            if (meta.route === '/admin/settings/activity') {
              if (preset.category === 'mobile') {
                findings.push(...(await auditKpiSectionMobile(page, preset, meta)));
              }
              const filterBtn = page
                .locator('button[aria-label*="Filter" i], button:has-text("Filter")')
                .first();
              if (await filterBtn.isVisible().catch(() => false)) {
                await filterBtn.click();
                await page.waitForTimeout(250);
                findings.push(...(await auditResponsivePage(page, preset, meta)));
                await captureResponsiveScreenshot(page, testInfo, preset, 'settings-activity-filter-sheet');
                await page.keyboard.press('Escape');
                await page.waitForTimeout(200);
              }
            }
          });
        }

        assertNoResponsiveFindings(findings);
      } finally {
        await finalizePresetVideo(context, page, testInfo, preset);
        await qa.finalize(`Completed Settings responsiveness audit on ${preset.label}.`);
      }
    });
  }
});
