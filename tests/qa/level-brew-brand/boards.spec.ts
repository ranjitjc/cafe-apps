import { test, expect, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  trackExternalRequests,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  expectTargetSizes,
  expectVisibleFocus,
  VIEWPORTS,
} from '../lib/checks';
import { PAGES, BOARDS, brandUrl, brandDir, shotsDir, ensureDir } from './helpers';

// Source: the brief given to QA for the LEVEL Brew brand boards (no docs/ux doc exists for the rebrand):
//  - docs/reviews/level-brew-brand/01-ui-brand-directions.md (what UI claims: offline, self-contained,
//    390 px phone and 1194 x 834 tablet mockups, logos + app icon, WCAG 2.2 AA)
//  - docs/design-system/README.md (44 px targets, focus ring), WCAG 2.2 AA
// These are design boards, not apps. Opened from disk (file://), at 1280 px wide.

const DESKTOP = VIEWPORTS.desktop;

async function openBoard(page: Page, file: string) {
  const external = await trackExternalRequests(page);
  const requests: string[] = [];
  const consoleErrors: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  await page.setViewportSize(DESKTOP);
  await page.goto(brandUrl(file));
  await page.waitForLoadState('load');
  return { external, requests, consoleErrors };
}

for (const p of PAGES) {
  test.describe(`${p.name} (design)`, () => {
    test('loads offline: no network, no console or page errors, files only from the brand folder', async ({ page }) => {
      const { external, requests, consoleErrors } = await openBoard(page, p.file);
      expect.soft(external, 'requests that leave the machine').toEqual([]);
      expect.soft(consoleErrors, 'console errors / page errors').toEqual([]);
      const outside = requests.filter(
        (u) => u.startsWith('file:') && !decodeURIComponent(u).includes('/docs/brand/level-brew/'),
      );
      expect.soft(outside, 'file requests outside docs/brand/level-brew').toEqual([]);
      // (cssRules is blocked on file://, so prove brand.css applied by one of its rules taking effect.)
      expect.soft(requests.some((u) => u.endsWith('/brand.css')), 'brand.css was requested').toBe(true);
      const applied = await page.evaluate(() => getComputedStyle(document.querySelector('.page')!).maxWidth);
      expect.soft(applied, 'brand.css applied (.page max-width)').toBe('1280px');
    });

    test('page basics, headings and landmarks', async ({ page }) => {
      await openBoard(page, p.file);
      const info = await page.evaluate(() => {
        const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({
          level: Number(h.tagName[1]),
          text: (h.textContent ?? '').trim().slice(0, 50),
        }));
        const skips: string[] = [];
        let prev = 0;
        for (const h of heads) {
          if (prev && h.level > prev + 1) skips.push(`h${prev} -> h${h.level} "${h.text}"`);
          prev = h.level;
        }
        return {
          lang: document.documentElement.lang,
          title: document.title,
          h1: heads.filter((h) => h.level === 1).length,
          skips,
          main: document.querySelectorAll('main, [role=main]').length,
          nav: document.querySelectorAll('nav, [role=navigation]').length,
          header: document.querySelectorAll('header').length,
          footer: document.querySelectorAll('footer').length,
          unlabelledSections: [...document.querySelectorAll('section')].filter((s) => !s.getAttribute('aria-labelledby') && !s.getAttribute('aria-label')).length,
        };
      });
      expect.soft(info.lang, 'html lang (WCAG 3.1.1)').toMatch(/^en/);
      expect.soft(info.title.length, 'title (WCAG 2.4.2)').toBeGreaterThan(5);
      expect.soft(info.h1, 'exactly one h1').toBe(1);
      expect.soft(info.skips, 'heading levels skipped (WCAG 1.3.1)').toEqual([]);
      expect.soft(info.main, 'page has one <main> landmark (WCAG 1.3.1 / 2.4.1)').toBe(1);
      expect.soft(info.unlabelledSections, 'sections without an accessible name').toBe(0);
      test.info().annotations.push({ type: 'landmarks', description: JSON.stringify(info) });
    });

    test('no horizontal overflow at 1280 px', async ({ page }) => {
      await openBoard(page, p.file);
      await expectNoHorizontalScroll(page);
    });

    test('axe WCAG 2.2 AA scan', async ({ page }, testInfo) => {
      await openBoard(page, p.file);
      await expectNoAxeViolations(page, testInfo);
    });

    test('target sizes (24 px WCAG, 44 px design system)', async ({ page }) => {
      await openBoard(page, p.file);
      await expectTargetSizes(page);
    });

    test('keyboard focus is visible on every stop', async ({ page }) => {
      await openBoard(page, p.file);
      await expectVisibleFocus(page, 120);
    });

    test('reflow at 320 px (informational: boards are desktop documents)', async ({ page }) => {
      await openBoard(page, p.file);
      await page.setViewportSize(VIEWPORTS.narrow);
      await expectNoHorizontalScroll(page);
    });

    test('full-page screenshot is saved', async ({ page }) => {
      await openBoard(page, p.file);
      ensureDir(shotsDir);
      await page.screenshot({
        path: join(shotsDir, `${p.key}-fullpage.jpg`),
        fullPage: true,
        type: 'jpeg',
        quality: 55,
      });
    });
  });
}

test.describe('Index links (design)', () => {
  test('index links the three boards, the targets exist, and each board links back', async ({ page }) => {
    await openBoard(page, 'index.html');
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? ''));
    for (const b of BOARDS) {
      expect.soft(hrefs, `index links ${b.file}`).toContain(b.file);
      expect.soft(existsSync(join(brandDir, b.file)), `${b.file} exists`).toBe(true);
    }
    const local = hrefs.filter((h) => !/^(https?:|mailto:|#)/.test(h));
    for (const h of local) expect.soft(existsSync(join(brandDir, h.split('#')[0])), `link target ${h} exists`).toBe(true);
    for (const b of BOARDS) {
      await page.goto(brandUrl(b.file));
      const back = await page.locator('a[href="index.html"]').count();
      expect.soft(back, `${b.file} links back to index.html`).toBeGreaterThan(0);
    }
    // Follow the links with a click, as a user would.
    await page.goto(brandUrl('index.html'));
    for (const b of BOARDS) {
      await page.locator(`a[href="${b.file}"]`).first().click();
      await expect.soft(page.locator('h1')).toContainText('Direction');
      expect.soft(page.url()).toContain(b.file);
      await page.goBack();
    }
  });
});

for (const b of BOARDS) {
  test.describe(`${b.name} mockups, logos and icons (design)`, () => {
    test('phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped', async ({ page }) => {
      await openBoard(page, b.file);
      const frames = await page.evaluate(() =>
        [...document.querySelectorAll('.frame > .device')].map((d) => {
          const el = d as HTMLElement;
          const r = el.getBoundingClientRect();
          return {
            kind: el.classList.contains('device-tablet') ? 'tablet' : 'phone',
            w: Math.round(r.width * 100) / 100,
            h: Math.round(r.height * 100) / 100,
            scrollW: el.scrollWidth,
            clientW: el.clientWidth,
            scrollH: el.scrollHeight,
            clientH: el.clientHeight,
          };
        }),
      );
      const phones = frames.filter((f) => f.kind === 'phone');
      const tablets = frames.filter((f) => f.kind === 'tablet');
      expect.soft(phones.length, 'phone frames').toBe(2);
      expect.soft(tablets.length, 'tablet frames').toBe(1);
      for (const f of phones) {
        expect.soft(f.w, 'phone frame width').toBe(390);
        expect.soft(f.scrollW, 'phone content wider than frame').toBeLessThanOrEqual(f.clientW);
      }
      for (const f of tablets) {
        expect.soft(f.w, 'tablet frame width').toBe(1194);
        expect.soft(f.h, 'tablet frame height').toBe(834);
        expect.soft(f.scrollW, 'tablet content wider than frame').toBeLessThanOrEqual(f.clientW);
        expect.soft(f.scrollH, 'tablet content taller than 834 px frame (clipped by overflow:hidden)').toBeLessThanOrEqual(f.clientH);
      }
      test.info().annotations.push({ type: 'frames', description: JSON.stringify(frames) });
    });

    test('logos and icons render with size, and are screenshotted', async ({ page }) => {
      await openBoard(page, b.file);
      ensureDir(shotsDir);
      // Frames
      const frames = page.locator('.frame');
      expect.soft(await frames.count()).toBe(3);
      const names = ['phone-1-menu', 'phone-2-order', 'tablet-counter'];
      for (let i = 0; i < (await frames.count()); i++) {
        await frames.nth(i).scrollIntoViewIfNeeded();
        await frames.nth(i).screenshot({ path: join(shotsDir, `${b.key}-mock-${names[i] ?? i}.jpg`), type: 'jpeg', quality: 70 });
      }
      // Logos: every svg inside a .lv cell
      const cells = page.locator('.logo-card .lv');
      const n = await cells.count();
      expect.soft(n, 'logo cells (3 concepts x 3 modes)').toBe(9);
      const bad: string[] = [];
      for (let i = 0; i < n; i++) {
        const cell = cells.nth(i);
        const concept = Math.floor(i / 3) + 1;
        const mode = ['full', 'one', 'rev'][i % 3];
        const svgs = cell.locator('svg');
        for (let k = 0; k < (await svgs.count()); k++) {
          const box = await svgs.nth(k).boundingBox();
          const bb = await svgs.nth(k).evaluate((s) => {
            const u = s.querySelector('use') as unknown as SVGGraphicsElement | null;
            const g = u ? u.getBBox() : null;
            return g ? { w: g.width, h: g.height } : null;
          });
          if (!box || box.width < 10 || box.height < 10) bad.push(`logo ${concept} ${mode} svg#${k}: no size`);
          if (!bb || bb.w <= 0 || bb.h <= 0) bad.push(`logo ${concept} ${mode} svg#${k}: <use> renders nothing`);
        }
        await cell.screenshot({ path: join(shotsDir, `${b.key}-logo-${concept}-${mode}.jpg`), type: 'jpeg', quality: 80 });
      }
      // Icons
      const icons = page.locator('.icon-fig');
      const m = await icons.count();
      expect.soft(m, 'icon figures').toBeGreaterThanOrEqual(5);
      for (let i = 0; i < m; i++) {
        const svg = icons.nth(i).locator('svg').first();
        const box = await svg.boundingBox();
        const bb = await svg.evaluate((s) => {
          const u = s.querySelector('use') as unknown as SVGGraphicsElement | null;
          const g = u ? u.getBBox() : null;
          return g ? { w: g.width, h: g.height } : null;
        });
        if (!box || box.width < 10 || box.height < 10) bad.push(`icon ${i + 1}: no size`);
        if (!bb || bb.w <= 0) bad.push(`icon ${i + 1}: <use> renders nothing`);
        await icons.nth(i).screenshot({ path: join(shotsDir, `${b.key}-icon-${i + 1}.jpg`), type: 'jpeg', quality: 85 });
      }
      expect.soft(bad, 'svg logos/icons that did not render').toEqual([]);
      // Every <use href="#id"> points at an id that exists.
      const dangling = await page.evaluate(() =>
        [...document.querySelectorAll('use')]
          .map((u) => u.getAttribute('href') ?? '')
          .filter((h) => h.startsWith('#') && !document.getElementById(h.slice(1))),
      );
      expect.soft(dangling, '<use> references to missing ids').toEqual([]);
    });

    test('logos and icons have accessible names (or are hidden)', async ({ page }) => {
      await openBoard(page, b.file);
      const unnamed = await page.evaluate(() =>
        [...document.querySelectorAll('svg')]
          .filter((s) => !s.closest('[aria-hidden="true"]') && s.getAttribute('aria-hidden') !== 'true' && s.getAttribute('width') !== '0')
          .filter((s) => !(s.getAttribute('aria-label') || s.querySelector('title')))
          .map((s) => s.outerHTML.slice(0, 80)),
      );
      expect.soft(unnamed, 'visible svgs with no aria-label/title and not aria-hidden').toEqual([]);
    });
  });
}
