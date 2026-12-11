import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';
import { RESPONSIVE_DEVICE_PRESETS } from '../helpers/device-presets';
import {
  assertNoResponsiveFindings,
  auditResponsivePage,
  captureResponsiveScreenshot,
  createPresetContext,
  finalizePresetVideo,
  measureInteractionSmoothness,
  ResponsiveFinding,
  RouteSourceMeta,
} from '../helpers/responsiveness-auditor';

const AUTH_ROUTES: RouteSourceMeta[] = [
  {
    route: '/admin/login',
    pageName: 'LoginPage',
    filePath: 'src/modules/admin/auth/pages/LoginPage.jsx',
    expectedSections: ['Auth Card', 'Email/Password Form', 'Submit Button'],
  },
  {
    route: '/admin/forgot-password',
    pageName: 'ForgotPasswordPage',
    filePath: 'src/modules/admin/auth/pages/ForgotPasswordPage.jsx',
    expectedSections: ['Auth Card', 'Email Input', 'Back Link'],
  },
  {
    route: '/admin/verify-otp',
    pageName: 'OtpVerificationPage',
    filePath: 'src/modules/admin/auth/pages/OtpVerificationPage.jsx',
    expectedSections: ['Auth Card', 'OTP Inputs'],
  },
  {
    route: '/admin/reset-password',
    pageName: 'ResetPasswordPage',
    filePath: 'src/modules/admin/auth/pages/ResetPasswordPage.jsx',
    expectedSections: ['Auth Card', 'Password Form'],
  },
  {
    route: '/admin/mfa-setup',
    pageName: 'MfaSetupPage',
    filePath: 'src/modules/admin/auth/pages/MfaSetupPage.jsx',
    expectedSections: ['Auth Card', 'QR / Secret Setup'],
  },
  {
    route: '/admin/mfa-challenge',
    pageName: 'MfaChallengePage',
    filePath: 'src/modules/admin/auth/pages/MfaChallengePage.jsx',
    expectedSections: ['Auth Card', 'MFA Code Input'],
  },
];

test.describe('Responsiveness — Auth Pages & Admin Shell (Header, Sidebar, MobileHeaderPortal)', () => {
  for (const preset of RESPONSIVE_DEVICE_PRESETS) {
    test(`RES-AUTH-${preset.id}: Auth pages responsive layout, inputs & icons on ${preset.label}`, async ({
      browser,
    }, testInfo) => {
      const qa = new QARecorder(testInfo, {
        qaId: `RES-AUTH-${preset.id}`,
        title: `Auth Module Responsiveness on ${preset.label}`,
        module: 'Responsiveness',
        severity: 'High',
        objective: `Audit all 6 Auth pages (layout, overflow, icons, touch targets, inputs) on ${preset.label}.`,
        expected: 'Zero horizontal overflow, zero broken/clipped icons, and zero viewport overlap across all Auth pages.',
      });

      const { context, page } = await createPresetContext(browser, preset, testInfo);
      const findings: ResponsiveFinding[] = [];

      try {
        for (const meta of AUTH_ROUTES) {
          await qa.step(`Audit ${meta.pageName} (${meta.route}) on ${preset.label}`, async () => {
            await page.goto(meta.route);
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(300);

            const pageFindings = await auditResponsivePage(page, preset, meta);
            findings.push(...pageFindings);

            await captureResponsiveScreenshot(page, testInfo, preset, `auth-${meta.pageName}`);
          });
        }

        // Interactive password visibility toggle & submit button touch test on LoginPage
        await qa.step(`Test interactive form controls & eye icon button on LoginPage (${preset.label})`, async () => {
          await page.goto('/admin/login');
          const eyeBtn = page.locator('button[aria-label*="password" i], button:has(svg)').first();
          if (await eyeBtn.isVisible().catch(() => false)) {
            await eyeBtn.click();
            await eyeBtn.click();
          }
          const submitBtn = page.locator('button[type="submit"]').first();
          await expect(submitBtn).toBeVisible();
        });

        assertNoResponsiveFindings(findings);
      } finally {
        await finalizePresetVideo(context, page, testInfo, preset);
        await qa.finalize(`Completed Auth responsiveness audit on ${preset.label}.`);
      }
    });

    test(`RES-SHELL-${preset.id}: Admin Shell (Header LiveClock, Sidebar Drawer, MobileHeaderPortal) on ${preset.label}`, async ({
      browser,
      adminStoragePath,
    }, testInfo) => {
      const qa = new QARecorder(testInfo, {
        qaId: `RES-SHELL-${preset.id}`,
        title: `Admin Shell & Navigation Drawer Responsiveness on ${preset.label}`,
        module: 'Responsiveness',
        severity: 'Critical',
        objective: `Verify Header LiveClock hidden below 1024px, mobile Sidebar drawer open/close smoothness, and MobileHeaderPortal slot on ${preset.label}.`,
        expected: 'Header clock stays hidden below 1024px; Sidebar drawer animates without stutter and closes cleanly.',
      });

      const { context, page } = await createPresetContext(browser, preset, testInfo, adminStoragePath);
      const findings: ResponsiveFinding[] = [];

      try {
        const shellMeta: RouteSourceMeta = {
          route: '/admin/dashboard',
          pageName: 'AdminLayout / Header / Sidebar',
          filePath: 'src/layouts/admin/Header.jsx & Sidebar.jsx',
          expectedSections: ['Header', 'MobileHeaderPortal', 'Sidebar Drawer'],
        };

        await qa.step(`Load /admin/dashboard and audit Header LiveClock & icons on ${preset.label}`, async () => {
          await page.goto('/admin/dashboard');
          await page.waitForLoadState('networkidle');
          findings.push(...(await auditResponsivePage(page, preset, shellMeta)));
          await captureResponsiveScreenshot(page, testInfo, preset, 'shell-dashboard-initial');
        });

        await qa.step(`Open mobile/tablet Sidebar drawer, check animation smoothness, and close (${preset.label})`, async () => {
          const menuBtn = page
            .locator('header button[aria-label*="menu" i], header button[aria-label*="sidebar" i], header button:has(svg)')
            .first();
          if (await menuBtn.isVisible().catch(() => false)) {
            const { maxFrameDeltaMs, stuttered } = await measureInteractionSmoothness(page, async () => {
              await menuBtn.click();
            });
            if (stuttered) {
              findings.push({
                preset: preset.label,
                route: shellMeta.route,
                pageName: shellMeta.pageName,
                filePath: 'src/layouts/admin/Sidebar.jsx',
                section: 'Sidebar Drawer',
                component: 'Sidebar.jsx',
                element: 'Mobile Sidebar Drawer Slide-In',
                issueType: 'animation-stutter',
                details: `Sidebar drawer slide-in stuttered (maxFrameDelta=${Math.round(maxFrameDeltaMs)}ms).`,
              });
            }

            await page.waitForTimeout(250);
            findings.push(...(await auditResponsivePage(page, preset, shellMeta)));
            await captureResponsiveScreenshot(page, testInfo, preset, 'shell-sidebar-open');

            // Close via Escape or backdrop/close button
            await page.keyboard.press('Escape');
            await page.waitForTimeout(200);
          }
        });

        assertNoResponsiveFindings(findings);
      } finally {
        await finalizePresetVideo(context, page, testInfo, preset);
        await qa.finalize(`Completed Admin Shell responsiveness audit on ${preset.label}.`);
      }
    });
  }
});
