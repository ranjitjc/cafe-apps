/** Debug aid: `E2E_DUMP=1 pnpm test:e2e` prints the visible text of the pages at each `dump()` call. */
import type { Page } from '@playwright/test';

export async function dump(label: string, pages: Record<string, Page>): Promise<void> {
  if (!process.env.E2E_DUMP) return;
  const parts: string[] = [`##### ${label}`];
  for (const [name, page] of Object.entries(pages)) {
    const text = await page.locator('body').innerText();
    parts.push(`--- ${name}\n${text.replace(/\n{2,}/g, '\n')}`);
  }
  console.log(parts.join('\n'));
}
