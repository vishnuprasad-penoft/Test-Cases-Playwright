import { test, TestInfo } from '@playwright/test';
import { NetworkAndConsoleMonitor } from './network-monitor';
import { humanPause, waitForAppReady } from './page-readiness.helper';

export type QASeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export interface QAMetadata {
  qaId: string;
  title: string;
  module: string;
  severity: QASeverity;
  objective: string;
  expected: string;
  isAdditional?: boolean;
  steps?: string[];
  actualSummary?: string;
}

export class QARecorder {
  private readonly steps: string[] = [];

  constructor(
    private readonly testInfo: TestInfo,
    private readonly meta: QAMetadata,
    private readonly monitor?: NetworkAndConsoleMonitor,
  ) {
    this.testInfo.annotations.push({
      type: 'qa-meta',
      description: JSON.stringify(meta),
    });
  }

  async step(description: string, fn: () => Promise<void>): Promise<void> {
    this.steps.push(description);
    await test.step(description, fn);
    if (this.monitor) {
      await waitForAppReady(this.monitor.getPage(), this.monitor, {
        idleMs: 250,
        timeoutMs: 12000,
        settleMs: 150,
      });
    }
  }

  async waitForReady(timeoutMs = 15000): Promise<void> {
    if (!this.monitor) return;
    await waitForAppReady(this.monitor.getPage(), this.monitor, {
      timeoutMs,
    });
  }

  async pause(ms = 300): Promise<void> {
    if (!this.monitor) return;
    await humanPause(this.monitor.getPage(), ms);
  }

  recordStep(description: string): void {
    this.steps.push(description);
  }

  async finalize(actualSummary?: string): Promise<void> {
    this.testInfo.annotations.push({
      type: 'qa-steps',
      description: JSON.stringify(this.steps),
    });
    if (actualSummary) {
      this.testInfo.annotations.push({
        type: 'qa-actual',
        description: actualSummary,
      });
    }
    if (this.monitor) {
      await this.testInfo.attach('qa-network', {
        body: Buffer.from(JSON.stringify(this.monitor.apiCalls, null, 2)),
        contentType: 'application/json',
      });
      await this.testInfo.attach('qa-console', {
        body: Buffer.from(
          JSON.stringify(
            {
              consoleErrors: this.monitor.consoleErrors,
              pageErrors: this.monitor.pageErrors,
            },
            null,
            2,
          ),
        ),
        contentType: 'application/json',
      });
    }
  }
}
