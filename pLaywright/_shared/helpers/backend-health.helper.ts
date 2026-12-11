/**
 * Backend & Database Readiness Pre-flight Helper.
 * Verifies that Express (Growdesk-server) is reachable before running live Playwright suites
 * so unreachable-server failures fail fast with a clear Environment diagnostic.
 */

export async function ensureBackendReady(
  apiBaseUrl: string,
  timeoutMs = 8000,
): Promise<void> {
  const origin = (() => {
    try {
      return new URL(apiBaseUrl).origin;
    } catch {
      return apiBaseUrl.replace(/\/api\/v1\/?$/, '');
    }
  })();

  const healthUrl = `${origin}/health`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      signal: controller.signal,
    });

    if (res.status === 404) {
      // Fallback probe if /health is not mounted on a custom proxy
      const fallbackRes = await fetch(
        `${apiBaseUrl.replace(/\/+$/, '')}/auth/me`,
        { method: 'GET', signal: controller.signal },
      );
      if (fallbackRes.status >= 500) {
        throw new Error(
          `Backend API returned HTTP ${fallbackRes.status} on ${apiBaseUrl}/auth/me.`,
        );
      }
      return;
    }

    if (res.status >= 500) {
      let detail = '';
      try {
        const body = await res.json();
        detail = body?.message || body?.status || JSON.stringify(body);
      } catch {
        // ignore non-json body
      }
      throw new Error(
        `Backend health check failed (HTTP ${res.status}) at ${healthUrl}${detail ? `: ${detail}` : ''}`,
      );
    }
  } catch (err: any) {
    const msg = err?.name === 'AbortError'
      ? `Timed out after ${timeoutMs}ms waiting for ${healthUrl}`
      : err?.message || String(err);
    throw new Error(
      `[ENVIRONMENT_ISSUE] GrowDesk backend server is not reachable at ${origin}. Start Growdesk-server before running live E2E tests. Details: ${msg}`,
    );
  } finally {
    clearTimeout(timer);
  }
}
