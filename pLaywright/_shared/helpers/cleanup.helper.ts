import { APIRequestContext } from '@playwright/test';

/**
 * Tracks dedicated QA records created during real E2E tests
 * and removes them cleanly (soft delete + permanent purge) via the live backend API.
 */
export class QACleanupHelper {
  private readonly createdUserIds = new Set<string>();
  private readonly createdDomainIds = new Set<string>();
  private readonly createdLocationIds = new Set<string>();
  private readonly createdRoleIds = new Set<string>();
  private readonly createdDepartmentIds = new Set<string>();

  trackUser(userId: string): void {
    if (userId) this.createdUserIds.add(String(userId));
  }

  trackDomain(domainId: string): void {
    if (domainId) this.createdDomainIds.add(String(domainId));
  }

  trackLocation(locationId: string): void {
    if (locationId) this.createdLocationIds.add(String(locationId));
  }

  trackRole(roleId: string): void {
    if (roleId) this.createdRoleIds.add(String(roleId));
  }

  trackDepartment(deptId: string): void {
    if (deptId) this.createdDepartmentIds.add(String(deptId));
  }

  private async cleanupEntityCollection(
    request: APIRequestContext,
    apiBaseUrl: string,
    resourcePath: string,
    idSet: Set<string>,
  ): Promise<void> {
    if (idSet.size === 0) return;

    const headers = { 'X-Requested-With': 'XMLHttpRequest' };
    for (const id of Array.from(idSet)) {
      const encoded = encodeURIComponent(id);
      try {
        await request.delete(`${apiBaseUrl}/admin/${resourcePath}/${encoded}`, {
          headers,
        });
        await request.delete(
          `${apiBaseUrl}/admin/${resourcePath}/${encoded}/permanent`,
          { headers },
        );
      } catch {
        // Ignore if already deleted/purged by the test itself
      } finally {
        idSet.delete(id);
      }
    }
  }

  async cleanupUsers(request: APIRequestContext, apiBaseUrl: string): Promise<void> {
    await this.cleanupEntityCollection(request, apiBaseUrl, 'users', this.createdUserIds);
  }

  async cleanupDomains(request: APIRequestContext, apiBaseUrl: string): Promise<void> {
    await this.cleanupEntityCollection(request, apiBaseUrl, 'domains', this.createdDomainIds);
  }

  async cleanupLocations(request: APIRequestContext, apiBaseUrl: string): Promise<void> {
    await this.cleanupEntityCollection(request, apiBaseUrl, 'locations', this.createdLocationIds);
  }

  async cleanupRoles(request: APIRequestContext, apiBaseUrl: string): Promise<void> {
    await this.cleanupEntityCollection(request, apiBaseUrl, 'roles', this.createdRoleIds);
  }

  async cleanupDepartments(request: APIRequestContext, apiBaseUrl: string): Promise<void> {
    await this.cleanupEntityCollection(
      request,
      apiBaseUrl,
      'departments',
      this.createdDepartmentIds,
    );
  }
}
