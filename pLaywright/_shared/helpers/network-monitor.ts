import { Page, Request } from '@playwright/test';

export interface NetworkLogEntry {
  method: string;
  url: string;
  safeParams?: Record<string, string>;
  status: number | null;
  statusText: string;
  durationMs: number;
  failed: boolean;
  failureText?: string;
  responseSummary?: {
    ok: boolean;
    recordCount?: number;
    errorCode?: string;
    message?: string;
  };
}

const SENSITIVE_PARAM_PATTERN =
  /^(token|access_token|refresh_token|password|otp|cookie|authorization|ticket|secret|api_key)$/i;

function sanitizeUrlAndParams(rawUrl: string): {
  safeUrl: string;
  safeParams: Record<string, string>;
} {
  try {
    const parsed = new URL(rawUrl);
    const safeParams: Record<string, string> = {};
    for (const [k, v] of parsed.searchParams.entries()) {
      if (SENSITIVE_PARAM_PATTERN.test(k)) {
        safeParams[k] = '[REDACTED]';
        parsed.searchParams.set(k, '[REDACTED]');
      } else {
        safeParams[k] = v;
      }
    }
    return {
      safeUrl: `${parsed.pathname}${parsed.search}`,
      safeParams,
    };
  } catch {
    return { safeUrl: rawUrl, safeParams: {} };
  }
}

export interface ConsoleLogEntry {
  type: string;
  text: string;
}

export class NetworkAndConsoleMonitor {
  public readonly apiCalls: NetworkLogEntry[] = [];
  public readonly consoleErrors: ConsoleLogEntry[] = [];
  public readonly pageErrors: string[] = [];
  private readonly pendingStartTimes = new WeakMap<Request, number>();
  private readonly inFlightRequests = new Set<Request>();
  private lastActivityAt = Date.now();

  constructor(private readonly page: Page, private readonly backendUrlPrefix: string) {
    this.attach();
  }

  public getPage(): Page {
    return this.page;
  }

  public get inFlightCount(): number {
    return this.inFlightRequests.size;
  }

  private attach(): void {
    this.page.on('request', (req) => {
      const url = req.url();
      if (this.isApiUrl(url)) {
        this.pendingStartTimes.set(req, Date.now());
        this.inFlightRequests.add(req);
        this.lastActivityAt = Date.now();
      }
    });

    this.page.on('response', async (res) => {
      const url = res.url();
      if (!this.isApiUrl(url)) return;
      const req = res.request();
      const start = this.pendingStartTimes.get(req) ?? Date.now();
      this.lastActivityAt = Date.now();
      const status = res.status();
      const { safeUrl, safeParams } = sanitizeUrlAndParams(url);

      let responseSummary: NetworkLogEntry['responseSummary'] = {
        ok: status < 400,
      };
      try {
        const contentType = res.headers()['content-type'] || '';
        if (contentType.includes('application/json')) {
          const json = await res.json().catch(() => null);
          if (json && typeof json === 'object') {
            const list =
              (Array.isArray(json.data) && json.data) ||
              (Array.isArray(json.users) && json.users) ||
              (Array.isArray(json.domains) && json.domains) ||
              (Array.isArray(json.roles) && json.roles) ||
              (Array.isArray(json.departments) && json.departments) ||
              (Array.isArray(json.locations) && json.locations) ||
              (Array.isArray(json.sessions) && json.sessions) ||
              (Array.isArray(json.logs) && json.logs) ||
              (Array.isArray(json.data?.data) && json.data.data) ||
              null;
            responseSummary = {
              ok: status < 400 && json.success !== false,
              ...(list ? { recordCount: list.length } : {}),
              ...(status >= 400 && json.error_code
                ? { errorCode: String(json.error_code) }
                : {}),
              ...(status >= 400 && json.message
                ? { message: String(json.message).slice(0, 180) }
                : {}),
            };
          }
        }
      } catch {
        // Response body may be unavailable on redirects or aborted requests
      }

      this.apiCalls.push({
        method: req.method(),
        url: safeUrl,
        ...(Object.keys(safeParams).length > 0 ? { safeParams } : {}),
        status,
        statusText: res.statusText(),
        durationMs: Date.now() - start,
        failed: status >= 400,
        responseSummary,
      });
    });

    this.page.on('requestfinished', (req) => {
      if (this.inFlightRequests.delete(req)) {
        this.lastActivityAt = Date.now();
      }
    });

    this.page.on('requestfailed', (req) => {
      const url = req.url();
      if (!this.isApiUrl(url)) return;
      this.inFlightRequests.delete(req);
      this.lastActivityAt = Date.now();
      const start = this.pendingStartTimes.get(req) ?? Date.now();
      const failureText = req.failure()?.errorText || 'Request failed';
      // Ignore aborted requests caused by fast navigation
      if (failureText.includes('ERR_ABORTED')) return;
      const { safeUrl, safeParams } = sanitizeUrlAndParams(url);
      this.apiCalls.push({
        method: req.method(),
        url: safeUrl,
        ...(Object.keys(safeParams).length > 0 ? { safeParams } : {}),
        status: null,
        statusText: 'NETWORK_ERROR',
        durationMs: Date.now() - start,
        failed: true,
        failureText,
      });
    });

    this.page.on('close', () => {
      this.inFlightRequests.clear();
    });

    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        this.consoleErrors.push({ type: msg.type(), text: msg.text() });
      }
    });

    this.page.on('pageerror', (err) => {
      this.pageErrors.push(err.message || String(err));
    });
  }

  private isApiUrl(url: string): boolean {
    return url.includes('/api/v1') || url.startsWith(this.backendUrlPrefix);
  }

  public getFailedApiCalls(): NetworkLogEntry[] {
    return this.apiCalls.filter((c) => c.failed);
  }

  /**
   * Waits until all in-flight backend API requests have settled cleanly
   * and stayed quiet for `idleMs` milliseconds (so chained React Query calls complete).
   */
  public async waitForApiIdle(
    options: { idleMs?: number; timeoutMs?: number } = {},
  ): Promise<void> {
    const idleMs = options.idleMs ?? 350;
    const timeoutMs = options.timeoutMs ?? 15000;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline && !this.page.isClosed()) {
      if (
        this.inFlightRequests.size === 0 &&
        Date.now() - this.lastActivityAt >= idleMs
      ) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  }
}
