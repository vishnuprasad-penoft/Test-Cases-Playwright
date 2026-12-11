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
  measureInteractionSmoothness,
  ResponsiveFinding,
  RouteSourceMeta,
} from '../helpers/responsiveness-auditor';

const CONSOLE_ROUTES: RouteSourceMeta[] = [
  {
    route: '/admin/dashboard',
    pageName: 'DashboardPage',
    filePath: 'src/modules/admin/dashboard/pages/DashboardPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Dashboard Cards', 'Widgets'],
  },
  {
    route: '/admin/console/users',
    pageName: 'UserPage',
    filePath: 'src/modules/admin/admin-console/users/pages/UserPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'UserKpiSection', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/users/trash',
    pageName: 'userTrash',
    filePath: 'src/modules/admin/admin-console/users/pages/userTrash.jsx',
    expectedSections: ['Retention Alert Banner', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/roles',
    pageName: 'RoleManagementPage',
    filePath: 'src/modules/admin/admin-console/roles/pages/RoleManagementPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'RoleKpiSection', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/roles/trash',
    pageName: 'RoleTrashPage',
    filePath: 'src/modules/admin/admin-console/roles/pages/RoleTrashPage.jsx',
    expectedSections: ['DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/roles/default-permissions',
    pageName: 'DefaultPermissionsPage',
    filePath: 'src/modules/admin/admin-console/roles/pages/DefaultPermissionsPage.jsx',
    expectedSections: ['Permissions Matrix', 'Action Controls'],
  },
  {
    route: '/admin/console/departments',
    pageName: 'DepartmentPage',
    filePath: 'src/modules/admin/admin-console/departments/pages/DepartmentPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'DepartmentKpiSection', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/departments/trash',
    pageName: 'DepartmentTrashPage',
    filePath: 'src/modules/admin/admin-console/departments/pages/DepartmentTrashPage.jsx',
    expectedSections: ['DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/locations',
    pageName: 'LocationPage',
    filePath: 'src/modules/admin/admin-console/locations/pages/LocationPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'LocationKpiSection', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/locations/trash',
    pageName: 'LocationTrashPage',
    filePath: 'src/modules/admin/admin-console/locations/pages/LocationTrashPage.jsx',
    expectedSections: ['DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/domains',
    pageName: 'DomainPage',
    filePath: 'src/modules/admin/admin-console/domains/pages/DomainPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'DomainKpiSection', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/domains/trash',
    pageName: 'DomainTrashPage',
    filePath: 'src/modules/admin/admin-console/domains/pages/DomainTrashPage.jsx',
    expectedSections: ['90-Day Soft-Delete Alert Banner', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/permission-matrix',
    pageName: 'PermissionMatrixPage',
    filePath: 'src/modules/admin/admin-console/permissions/pages/PermissionMatrixPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Permission Tree Table'],
  },
  {
    route: '/admin/console/sessions',
    pageName: 'SessionsPage',
    filePath: 'src/modules/admin/admin-console/sessions/pages/SessionsPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'SessionKpiSection (KpiSection)', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/audit-logs',
    pageName: 'AuditLogPage',
    filePath: 'src/modules/admin/admin-console/audit-logs/pages/AuditLogPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'AuditLogKpiSection (KpiSection)', 'DetailsSearchFilter', 'Table'],
  },
  {
    route: '/admin/console/access-security',
    pageName: 'AccessSecurityPage',
    filePath: 'src/modules/admin/admin-console/access-security/pages/AccessSecurityPage.jsx',
    expectedSections: ['MobileHeaderPortal', 'Tabs', 'AccessSecurityKpiSection (KpiSection)', 'Policy Cards'],
  },
  {
    route: '/admin/console/lifecycle',
    pageName: 'LifecyclePage',
    filePath: 'src/modules/admin/admin-console/lifecycle/pages/LifecyclePage.jsx',
    expectedSections: ['MobileHeaderPortal', 'LifecycleKpiSection', 'DetailsSearchFilter', 'Table'],
  },
];

const KPI_ANIMATED_ROUTES = new Set([
  '/admin/console/users',
  '/admin/console/roles',
  '/admin/console/departments',
  '/admin/console/locations',
  '/admin/console/domains',
  '/admin/console/sessions',
  '/admin/console/audit-logs',
  '/admin/console/access-security',
  '/admin/console/lifecycle',
]);

test.describe('Responsiveness — Dashboard & Admin Console (KPIs, Bottom Sheets, Modals, Tables, Tabs, Icons)', () => {
  for (const preset of RESPONSIVE_DEVICE_PRESETS) {
    test(`RES-ADM-${preset.id}: All Admin Console pages, KPI auto-scroll, Filter sheets & Icons on ${preset.label}`, async ({
      browser,
      adminStoragePath,
    }, testInfo) => {
      const qa = new QARecorder(testInfo, {
        qaId: `RES-ADM-${preset.id}`,
        title: `Dashboard & Admin Console Full Responsiveness on ${preset.label}`,
        module: 'Responsiveness',
        severity: 'Critical',
        objective: `Audit all 17 Dashboard & Admin Console routes, KpiSection mobile auto-scroll, Filter bottom sheets, Tabs, and Icons on ${preset.label}.`,
        expected: 'Zero overflow, zero broken/clipped icons, smooth KPI & bottom-sheet animations across all pages.',
      });

      const { context, page } = await createPresetContext(browser, preset, testInfo, adminStoragePath);
      const findings: ResponsiveFinding[] = [];

      try {
        for (const meta of CONSOLE_ROUTES) {
          await qa.step(`Audit ${meta.pageName} (${meta.route}) on ${preset.label}`, async () => {
            await page.goto(meta.route);
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(350);

            findings.push(...(await auditResponsivePage(page, preset, meta)));
            await captureResponsiveScreenshot(page, testInfo, preset, `console-${meta.pageName}`);

            // 1. Mobile KPI auto-scroll & touch swipe stress check
            if (preset.category === 'mobile' && KPI_ANIMATED_ROUTES.has(meta.route)) {
              findings.push(...(await auditKpiSectionMobile(page, preset, meta)));
            }

            // 1b. Permission Matrix blur, sticky breakpoint & mobile Edit permissions width check
            if (meta.route === '/admin/console/permission-matrix') {
              if (preset.category === 'mobile') {
                const editPermsBtn = page.getByRole('button', { name: /Edit permissions/i }).first();
                if (await editPermsBtn.isVisible().catch(() => false)) {
                  const btnBox = await editPermsBtn.boundingBox();
                  const vw = preset.contextOptions.viewport?.width ?? 393;
                  if (btnBox && btnBox.width < vw * 0.7) {
                    findings.push({
                      preset: preset.label,
                      route: meta.route,
                      pageName: meta.pageName,
                      filePath: meta.filePath,
                      section: 'Role Header Actions',
                      component: 'PermissionMatrixPage.jsx',
                      element: 'Edit permissions Button',
                      issueType: 'modal-overflow',
                      details: `Mobile Edit permissions button (${Math.round(btnBox.width)}px) is not full width on ${vw}px viewport.`,
                    });
                  }
                }
              }

              const leftStyle = await page.locator('table tbody tr td').first().evaluate((el) => {
                const cs = getComputedStyle(el);
                return { position: cs.position, backdropFilter: cs.backdropFilter };
              });
              if (preset.category === 'mobile' && leftStyle.position === 'sticky') {
                findings.push({
                  preset: preset.label,
                  route: meta.route,
                  pageName: meta.pageName,
                  filePath: 'src/modules/admin/admin-console/permissions/components/PermissionMatrixTreeTable.jsx',
                  section: 'Permission Tree Table',
                  component: 'PermissionMatrixTreeTable.jsx',
                  element: 'Left Accordion Column (td)',
                  issueType: 'horizontal-overflow',
                  details: 'Left accordion column remained position:sticky on mobile instead of scrolling horizontally.',
                });
              }
              if (preset.category === 'tablet' && leftStyle.position !== 'sticky') {
                findings.push({
                  preset: preset.label,
                  route: meta.route,
                  pageName: meta.pageName,
                  filePath: 'src/modules/admin/admin-console/permissions/components/PermissionMatrixTreeTable.jsx',
                  section: 'Permission Tree Table',
                  component: 'PermissionMatrixTreeTable.jsx',
                  element: 'Left Accordion Column (td)',
                  issueType: 'horizontal-overflow',
                  details: `Expected position:sticky on Tablet (>=768px), got "${leftStyle.position}".`,
                });
              }
              if (!leftStyle.backdropFilter || !leftStyle.backdropFilter.includes('blur')) {
                findings.push({
                  preset: preset.label,
                  route: meta.route,
                  pageName: meta.pageName,
                  filePath: 'src/modules/admin/admin-console/permissions/components/PermissionMatrixTreeTable.jsx',
                  section: 'Permission Tree Table',
                  component: 'PermissionMatrixTreeTable.jsx',
                  element: 'Left Accordion Column Backdrop Blur',
                  issueType: 'element-overlap',
                  details: `Expected hard backdrop-blur on left accordion column, got "${leftStyle.backdropFilter || 'none'}".`,
                });
              }
            }

            // 2. Mobile/Tablet Filter Bottom Sheet open -> audit -> close
            const filterBtn = page
              .locator('button[aria-label*="Filter" i], button:has-text("Filter")')
              .first();
            if (await filterBtn.isVisible().catch(() => false)) {
              const { maxFrameDeltaMs, stuttered } = await measureInteractionSmoothness(page, async () => {
                await filterBtn.click();
              });
              if (stuttered) {
                findings.push({
                  preset: preset.label,
                  route: meta.route,
                  pageName: meta.pageName,
                  filePath: 'src/components/ui/table/DetailsSearchFilter.jsx',
                  section: 'Filter Bottom Sheet',
                  component: 'DetailsSearchFilter.jsx',
                  element: 'Filter Sheet Open Animation',
                  issueType: 'animation-stutter',
                  details: `Filter sheet animation stuttered (maxFrameDelta=${Math.round(maxFrameDeltaMs)}ms).`,
                });
              }

              await page.waitForTimeout(250);
              findings.push(...(await auditResponsivePage(page, preset, meta)));
              await page.keyboard.press('Escape');
              await page.waitForTimeout(200);
            }
          });
        }

        assertNoResponsiveFindings(findings);
      } finally {
        await finalizePresetVideo(context, page, testInfo, preset);
        await qa.finalize(`Completed Admin Console sweep on ${preset.label}.`);
      }
    });

    test(`RES-MODALS-${preset.id}: Mobile Bottom Sheets, Form Modals, Tabs & Detail Pages on ${preset.label}`, async ({
      browser,
      adminStoragePath,
    }, testInfo) => {
      const qa = new QARecorder(testInfo, {
        qaId: `RES-MODALS-${preset.id}`,
        title: `Modals, Bottom Sheets & Detail Pages Responsiveness on ${preset.label}`,
        module: 'Responsiveness',
        severity: 'High',
        objective: `Stress-test NewUserModal, AddLocationModal, LifecycleDetailsModal (full-width Close button), AccessSecurity tabs, and UserDetailPage on ${preset.label}.`,
        expected: 'All modals/bottom sheets fit viewport cleanly, buttons are reachable, and Close button spans full width on mobile.',
      });

      const { context, page } = await createPresetContext(browser, preset, testInfo, adminStoragePath);
      const findings: ResponsiveFinding[] = [];

      try {
        // 1. NewUserModal bottom sheet / dialog
        await qa.step(`Audit NewUserModal on /admin/console/users (${preset.label})`, async () => {
          const meta: RouteSourceMeta = {
            route: '/admin/console/users',
            pageName: 'NewUserModal',
            filePath: 'src/modules/admin/admin-console/users/components/NewUserModal.jsx',
            expectedSections: ['Modal / Bottom Sheet', 'Department & Role Selects'],
          };
          await page.goto('/admin/console/users');
          await page.waitForLoadState('networkidle');
          const addBtn = page.getByRole('button', { name: /New User|Add User/i }).first();
          if (await addBtn.isVisible().catch(() => false)) {
            await addBtn.click();
            await page.waitForTimeout(300);
            findings.push(...(await auditResponsivePage(page, preset, meta)));
            await captureResponsiveScreenshot(page, testInfo, preset, 'modal-NewUserModal');
            await page.keyboard.press('Escape');
          }
        });

        // 2. AddLocationModal bottom sheet / dialog + numeric-only validation error visibility
        await qa.step(`Audit AddLocationModal on /admin/console/locations (${preset.label})`, async () => {
          const meta: RouteSourceMeta = {
            route: '/admin/console/locations',
            pageName: 'AddLocationModal',
            filePath: 'src/modules/admin/admin-console/locations/components/AddLocationModal.jsx',
            expectedSections: ['Modal / Bottom Sheet', 'Validation Error', 'Form Inputs'],
          };
          await page.goto('/admin/console/locations');
          await page.waitForLoadState('networkidle');
          const addBtn = page.getByRole('button', { name: /Add location/i }).first();
          if (await addBtn.isVisible().catch(() => false)) {
            await addBtn.click();
            const dialog = page.getByRole('dialog');
            await expect(dialog).toBeVisible();
            await dialog.locator('input').first().fill('12345');
            await page.waitForTimeout(200);
            findings.push(...(await auditResponsivePage(page, preset, meta)));
            await captureResponsiveScreenshot(page, testInfo, preset, 'modal-AddLocationModal');
            await page.keyboard.press('Escape');
          }
        });

        // 3. LifecycleDetailsModal mobile bottom-sheet full-width Close button
        await qa.step(`Audit LifecycleDetailsModal on /admin/console/lifecycle (${preset.label})`, async () => {
          const meta: RouteSourceMeta = {
            route: '/admin/console/lifecycle',
            pageName: 'LifecycleDetailsModal',
            filePath: 'src/modules/admin/admin-console/lifecycle/components/LifecycleDetailsModal.jsx',
            expectedSections: ['Bottom Sheet', 'Full-Width Close Button'],
          };
          await page.goto('/admin/console/lifecycle');
          await page.waitForLoadState('networkidle');
          const firstRow = page.locator('table tbody tr').first();
          if (await firstRow.isVisible().catch(() => false)) {
            await firstRow.click();
            const dialog = page.getByRole('dialog');
            await expect(dialog).toBeVisible({ timeout: 10000 });
            const closeBtn = dialog.getByRole('button', { name: /^Close$/i });
            await expect(closeBtn).toBeVisible();

            if (preset.category === 'mobile') {
              const btnBox = await closeBtn.boundingBox();
              const dlgBox = await dialog.boundingBox();
              if (btnBox && dlgBox && btnBox.width < dlgBox.width * 0.8) {
                findings.push({
                  preset: preset.label,
                  route: meta.route,
                  pageName: meta.pageName,
                  filePath: meta.filePath,
                  section: 'Bottom Sheet Footer',
                  component: 'LifecycleDetailsModal.jsx',
                  element: 'Close Button',
                  issueType: 'modal-overflow',
                  details: `Mobile bottom-sheet Close button width (${Math.round(btnBox.width)}px) did not span full width of dialog (${Math.round(dlgBox.width)}px).`,
                });
              }
            }

            findings.push(...(await auditResponsivePage(page, preset, meta)));
            await captureResponsiveScreenshot(page, testInfo, preset, 'modal-LifecycleDetailsModal');
            await closeBtn.click();
          }
        });

        // 4. AccessSecurityPage all 6 tabs responsive check
        await qa.step(`Audit all Access & Security tabs on ${preset.label}`, async () => {
          const meta: RouteSourceMeta = {
            route: '/admin/console/access-security',
            pageName: 'AccessSecurityPage',
            filePath: 'src/modules/admin/admin-console/access-security/pages/AccessSecurityPage.jsx',
            expectedSections: ['Tabs', 'KpiSection', 'Policy Forms'],
          };
          await page.goto('/admin/console/access-security');
          await page.waitForLoadState('networkidle');
          const tabs = page.getByRole('tab');
          const tabCount = await tabs.count();
          for (let i = 0; i < tabCount; i++) {
            await tabs.nth(i).click();
            await page.waitForTimeout(250);
            findings.push(...(await auditResponsivePage(page, preset, meta)));
          }
        });

        // 5. UserDetailPage PermissionsTab & UserPermissionMatrixModal responsive check
        await qa.step(`Audit UserDetailPage PermissionsTab & UserPermissionMatrixModal on ${preset.label}`, async () => {
          const tabMeta: RouteSourceMeta = {
            route: '/admin/console/users/USR-1001',
            pageName: 'PermissionsTab',
            filePath: 'src/modules/admin/admin-console/users/components/user-detail/PermissionsTab.jsx',
            expectedSections: ['Customize Button', 'PermissionMatrixTreeTable'],
          };
          await page.goto('/admin/console/users/USR-1001');
          await page.waitForLoadState('networkidle');

          const permsTab = page.getByRole('tab', { name: /Permissions/i }).first();
          if (await permsTab.isVisible().catch(() => false)) {
            await permsTab.click();
            await page.waitForTimeout(300);
            findings.push(...(await auditResponsivePage(page, preset, tabMeta)));
            await captureResponsiveScreenshot(page, testInfo, preset, 'user-detail-PermissionsTab');

            const customizeBtn = page.getByRole('button', { name: /Customize/i }).first();
            if (await customizeBtn.isVisible().catch(() => false)) {
              if (preset.category === 'mobile') {
                const btnBox = await customizeBtn.boundingBox();
                const vw = preset.contextOptions.viewport?.width ?? 393;
                if (btnBox && btnBox.width < vw * 0.65) {
                  findings.push({
                    preset: preset.label,
                    route: tabMeta.route,
                    pageName: tabMeta.pageName,
                    filePath: tabMeta.filePath,
                    section: 'Role Permissions Card',
                    component: 'PermissionsTab.jsx',
                    element: 'Customize Button',
                    issueType: 'modal-overflow',
                    details: `Mobile Customize button (${Math.round(btnBox.width)}px) is not full width on ${vw}px viewport.`,
                  });
                }
              }

              await customizeBtn.click();
              await page.waitForTimeout(300);
              const modalMeta: RouteSourceMeta = {
                route: '/admin/console/users/USR-1001',
                pageName: 'UserPermissionMatrixModal',
                filePath: 'src/modules/admin/admin-console/users/components/UserPermissionMatrixModal.jsx',
                expectedSections: ['Edit Button', 'PermissionMatrixTreeTable'],
              };
              findings.push(...(await auditResponsivePage(page, preset, modalMeta)));
              await captureResponsiveScreenshot(page, testInfo, preset, 'modal-UserPermissionMatrixModal');

              const modalDialog = page.getByRole('dialog');
              const modalEditBtn = modalDialog.getByRole('button', { name: /^Edit$/i }).first();
              if (preset.category === 'mobile' && (await modalEditBtn.isVisible().catch(() => false))) {
                const btnBox = await modalEditBtn.boundingBox();
                const dlgBox = await modalDialog.boundingBox();
                if (btnBox && dlgBox && btnBox.width < dlgBox.width * 0.75) {
                  findings.push({
                    preset: preset.label,
                    route: modalMeta.route,
                    pageName: modalMeta.pageName,
                    filePath: modalMeta.filePath,
                    section: 'Modal Toolbar',
                    component: 'UserPermissionMatrixModal.jsx',
                    element: 'Edit Button',
                    issueType: 'modal-overflow',
                    details: `Mobile UserPermissionMatrixModal Edit button (${Math.round(btnBox.width)}px) is not full width of dialog (${Math.round(dlgBox.width)}px).`,
                  });
                }
              }

              await page.keyboard.press('Escape');
              await page.waitForTimeout(200);
            }
          }
        });

        assertNoResponsiveFindings(findings);
      } finally {
        await finalizePresetVideo(context, page, testInfo, preset);
        await qa.finalize(`Completed Modals, Bottom Sheets & Detail audit on ${preset.label}.`);
      }
    });
  }
});
