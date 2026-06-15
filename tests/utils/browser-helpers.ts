import type { Page } from '@playwright/test';

export class BrowserHelpers {
  static async dismissAllOverlays(page: Page): Promise<void> {
    const closeButtons = [
      page.getByRole('button', { name: /Close advisory|Close alert bar|Close|Close alert/i }),
      page.getByRole('button', { name: /Dismiss|No thanks|Skip/i }),
      page.locator('button[aria-label="Close"]'),
      page.locator('button[title="Close"]'),
    ];

    for (const btn of closeButtons) {
      try {
        if (await btn.count()) {
          await btn.first().click().catch(() => {});
        }
      } catch {
        // ignore and continue
      }
    }
  }

  static async waitForLoadingComplete(page: Page): Promise<void> {
    await page.waitForLoadState('networkidle').catch(() => {});
  }

  static async navigateTo(page: Page, url: string): Promise<void> {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await BrowserHelpers.waitForLoadingComplete(page);
    await BrowserHelpers.dismissAllOverlays(page);
  }
}
