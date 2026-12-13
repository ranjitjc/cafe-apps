import { test, expect, type Page } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BOARDS, brandUrl, contrastDir, ensureDir, hexToRgb, ratioHex, ratioRgb, trunc2, toHex, type RGB } from './helpers';

// Source: the contrast tables printed on each board (section "4. Contrast (WCAG 2.2 AA)"),
// WCAG 2.2 SC 1.4.3 (text 4.5:1, large text 3:1) and 1.4.11 (UI parts 3:1), and the brief's request to
// recompute every ratio by script. UI computed by hand and truncated; tolerance 0.02.
// Four parts per board:
//  1. every printed number in the tables vs the exact ratio of the colours named in its row
//  2. a role-based audit of the :root tokens (independent of what UI chose to list)
//  3. computed styles of every text element: colour vs effective background
//  4. the focus ring as drawn when tabbing, vs the background next to it

const TOL = 0.02;
const PROPS = [
  'bg-page', 'surface', 'surface-sunken', 'surface-disabled', 'surface-inverse', 'text', 'text-muted', 'text-disabled',
  'text-on-fill', 'text-inverse', 'text-link', 'border-subtle', 'border-control', 'focus', 'focus-inverse',
  'action-primary', 'action-primary-hover', 'action-primary-active', 'action-primary-subtle', 'action-destructive',
  'action-destructive-hover', 'selected-border', 'selected-bg', 'info-strong', 'info-subtle', 'info-text',
  'success-strong', 'success-subtle', 'success-text', 'warning-strong', 'warning-subtle', 'warning-text',
  'error-strong', 'error-subtle', 'error-text', 'neutral-strong', 'neutral-subtle', 'neutral-text',
  'attention-border', 'attention-bg', 'status-received', 'status-being-made', 'status-ready', 'status-picked-up',
  'status-cancelled', 'item-unavailable-bg', 'item-unavailable-text', 'accent',
];

type Tokens = Record<string, string>;

async function readTokens(page: Page): Promise<Tokens> {
  const raw = await page.evaluate((names) => {
    const cs = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(`--color-${n}`).trim()]));
  }, PROPS);
  const out: Tokens = {};
  for (const [k, v] of Object.entries(raw)) {
    const m = v.match(/#[0-9a-fA-F]{6}/);
    out[k] = m ? m[0].toUpperCase() : v;
  }
  return out;
}

// ---- 1. printed tables ----
type Row = { section: string; cells: string[] };
async function readTables(page: Page) {
  return page.evaluate(() => {
    const out: { head: string[]; rows: { section: string; cells: string[] }[] }[] = [];
    for (const t of document.querySelectorAll('#con-h')) {
      const sec = t.closest('section')!;
      for (const table of sec.querySelectorAll('table')) {
        const head = [...table.querySelectorAll('thead th')].map((th) => (th.textContent ?? '').trim());
        let section = '';
        const rows: { section: string; cells: string[] }[] = [];
        for (const tr of table.querySelectorAll('tbody tr')) {
          const th = tr.querySelector('th[colspan]');
          if (th) { section = (th.textContent ?? '').trim(); continue; }
          rows.push({ section, cells: [...tr.querySelectorAll('td')].map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim()) });
        }
        out.push({ head, rows });
      }
    }
    return out;
  });
}

async function readSwatchNames(page: Page): Promise<Record<string, string>> {
  const pairs = await page.evaluate(() =>
    [...document.querySelectorAll('.sw .meta')].map((m) => ({
      name: (m.querySelector('b')?.textContent ?? '').replace(/\s*\(.*\)/, '').trim(),
      detail: (m.querySelector('span')?.textContent ?? '').trim(),
    })),
  );
  const map: Record<string, string> = {};
  for (const p of pairs) {
    const hex = p.detail.match(/#[0-9A-Fa-f]{6}/);
    if (p.name && hex && !(p.name in map)) map[p.name] = hex[0].toUpperCase();
  }
  return map;
}

function colorsInLabel(label: string, names: Record<string, string>, aliases: Record<string, string>): { name: string; hex: string }[] {
  const found: { name: string; hex: string; idx: number }[] = [];
  for (const m of label.matchAll(/#[0-9A-Fa-f]{6}/g)) found.push({ name: m[0], hex: m[0].toUpperCase(), idx: m.index! });
  const all: Record<string, string> = { White: '#FFFFFF', ...names };
  const keys = Object.keys(all).sort((a, b) => b.length - a.length);
  const taken: [number, number][] = [];
  for (const k of keys) {
    const re = new RegExp(`(?<![A-Za-z])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'g');
    for (const m of label.matchAll(re)) {
      const start = m.index!;
      const end = start + k.length;
      if (taken.some(([s, e]) => start < e && end > s)) continue;
      // A name followed shortly by its own hex ("Warning text #804000") is that hex, not the swatch.
      if (/^( (?:text|ring|fill))? #[0-9A-Fa-f]{6}/.test(label.slice(end))) { taken.push([start, end]); continue; }
      taken.push([start, end]);
      found.push({ name: k, hex: all[k], idx: start });
    }
  }
  for (const [phrase, hex] of Object.entries(aliases)) {
    for (const m of label.matchAll(new RegExp(phrase, 'g'))) found.push({ name: phrase, hex, idx: m.index! });
  }
  const seen = new Set<string>();
  return found
    .sort((a, b) => a.idx - b.idx)
    .filter((f) => (seen.has(f.hex) ? false : (seen.add(f.hex), true)))
    .map(({ name, hex }) => ({ name, hex }));
}

type Claim = {
  table: string; section: string; row: string; printed: number; needs: number; aaSays: string;
  best: string; exact: number; diff: number; verdict: string;
};

function nums(s: string): number[] {
  return [...s.matchAll(/\d+\.\d+/g)].map((m) => parseFloat(m[0]));
}

function auditClaims(board: string, tables: Awaited<ReturnType<typeof readTables>>, tk: Tokens, names: Record<string, string>) {
  const aliases: Record<string, string> = {
    'warning tint': tk['warning-subtle'], 'success tint': tk['success-subtle'], 'info tint': tk['info-subtle'],
    'error tint': tk['error-subtle'], 'attention tint': tk['attention-bg'],
  };
  const claims: Claim[] = [];
  const unparsed: string[] = [];
  const [main, status] = tables;

  for (const r of main.rows) {
    const [label, , ratioCell, needsCell, aa] = r.cells;
    const needs = parseFloat(needsCell);
    const printed = nums(ratioCell);
    if (/^Strong tones/.test(label)) {
      const cands = ['info', 'success', 'error'].map((t) => ratioHex(tk[`${t}-strong`], tk[`${t}-subtle`]));
      const lo = Math.min(...cands), hi = Math.max(...cands);
      for (const [pv, ex, nm] of [[printed[0], lo, 'lowest'], [printed[1], hi, 'highest']] as [number, number, string][]) {
        const d = ex - pv;
        claims.push({ table: 'main', section: r.section, row: `${label} (${nm} of info/success/error strong on tint)`, printed: pv, needs, aaSays: aa,
          best: `computed ${cands.map((c) => c.toFixed(3)).join(' / ')}`, exact: ex, diff: d,
          verdict: Math.abs(d) > TOL ? 'DIFF>0.02' : ex < needs && /pass/i.test(aa) ? 'FAILS AA' : 'ok' });
      }
      continue;
    }
    // "... on their tints": the tint hexes are in the "Used for" cell, so add the hex codes from there.
    const cols = colorsInLabel(/their tints/.test(label) ? `${label} ${(r.cells[1].match(/#[0-9A-Fa-f]{6}/g) ?? []).join(' ')}` : label, names, aliases);
    if (cols.length < 2) { unparsed.push(`${label} (colours found: ${cols.map((c) => c.hex).join(',')})`); continue; }
    const pairs: { desc: string; ratio: number }[] = [];
    for (let i = 0; i < cols.length; i++)
      for (let j = i + 1; j < cols.length; j++)
        pairs.push({ desc: `${cols[i].name} ${cols[i].hex} / ${cols[j].name} ${cols[j].hex}`, ratio: ratioHex(cols[i].hex, cols[j].hex) });
    for (const pv of printed) {
      const best = pairs.reduce((a, b) => (Math.abs(a.ratio - pv) <= Math.abs(b.ratio - pv) ? a : b));
      const d = best.ratio - pv;
      let verdict = 'ok';
      if (Math.abs(d) > TOL) verdict = 'DIFF>0.02';
      else if (best.ratio < needs && /pass/i.test(aa)) verdict = 'FAILS AA';
      else if (pv - best.ratio > 0.005) verdict = 'overstated (rounded up)';
      claims.push({ table: 'main', section: r.section, row: label, printed: pv, needs, aaSays: aa, best: best.desc, exact: best.ratio, diff: d, verdict });
    }
    // Any pair in the row that fails its need although the row says Pass (hides behind a closer match).
    for (const p of pairs) {
      if (p.ratio < needs && /pass/i.test(aa) && printed.some((pv) => Math.abs(pv - p.ratio) <= TOL))
        claims.push({ table: 'main', section: r.section, row: label, printed: p.ratio, needs, aaSays: aa, best: p.desc, exact: p.ratio, diff: 0, verdict: 'FAILS AA' });
    }
  }

  // Status fills: columns = white text on fill (4.5), vs surface, vs page, vs attention tint (3).
  const bgs: [string, string][] = [['white', '#FFFFFF'], ['surface', tk['surface']], ['page', tk['bg-page']], ['attention-bg', tk['attention-bg']]];
  const roles = ['received', 'being-made', 'ready', 'picked-up', 'cancelled'];
  status.rows.forEach((r, i) => {
    const fillHex = (r.cells[1].match(/#[0-9A-Fa-f]{6}/) ?? [''])[0].toUpperCase();
    const tokenHex = tk[`status-${roles[i]}`];
    if (fillHex !== tokenHex) claims.push({ table: 'status', section: '', row: `${r.cells[0]}: printed fill ${fillHex} differs from --color-status-${roles[i]} ${tokenHex}`, printed: 0, needs: 0, aaSays: '', best: '', exact: 0, diff: 0, verdict: 'FILL MISMATCH' });
    bgs.forEach(([bn, bh], k) => {
      const pv = parseFloat(r.cells[2 + k]);
      const need = k === 0 ? 4.5 : 3;
      const ex = ratioHex(tokenHex, bh);
      const d = ex - pv;
      claims.push({ table: 'status', section: '', row: `${r.cells[0]} vs ${bn}`, printed: pv, needs: need, aaSays: r.cells[6] ?? '', best: `${tokenHex} / ${bh}`, exact: ex, diff: d,
        verdict: Math.abs(d) > TOL ? 'DIFF>0.02' : ex < need ? 'FAILS AA' : pv - ex > 0.005 ? 'overstated (rounded up)' : 'ok' });
    });
  });
  return { claims, unparsed };
}

// ---- 2. role audit ----
const ROLE_PAIRS: [string, string, number, string][] = [
  ['text', 'surface', 4.5, 'body on card'], ['text', 'bg-page', 4.5, 'body on page'], ['text', 'surface-sunken', 4.5, 'body on sunken'],
  ['text', 'selected-bg', 4.5, 'body on selected row'], ['text', 'action-primary-subtle', 4.5, 'body on secondary hover'],
  ['text', 'info-subtle', 4.5, 'body on info banner'], ['text', 'success-subtle', 4.5, 'body on success banner'],
  ['text', 'warning-subtle', 4.5, 'body on warning'], ['text', 'error-subtle', 4.5, 'body on error banner'],
  ['text', 'attention-bg', 4.5, 'body on attention card / check tag'], ['text', 'neutral-subtle', 4.5, 'body on neutral'],
  ['text', 'accent', 4.5, 'text on accent chip'],
  ['text-muted', 'surface', 4.5, 'muted on card'], ['text-muted', 'bg-page', 4.5, 'muted on page'], ['text-muted', 'surface-sunken', 4.5, 'muted on sunken (thumb icon)'],
  ['text-muted', 'selected-bg', 4.5, 'muted on selected row'], ['text-muted', 'attention-bg', 4.5, 'muted on attention card'],
  ['text-muted', 'surface-disabled', 4.5, 'muted on blocked option'], ['text-muted', 'neutral-subtle', 4.5, 'muted on neutral'],
  ['text-on-fill', 'action-primary', 4.5, 'primary label'], ['text-on-fill', 'action-primary-hover', 4.5, 'primary label hover'],
  ['text-on-fill', 'action-primary-active', 4.5, 'primary label pressed'], ['text-on-fill', 'action-destructive', 4.5, 'destructive label'],
  ['text-on-fill', 'action-destructive-hover', 4.5, 'destructive label hover'],
  ['text-on-fill', 'status-received', 4.5, 'status Received label'], ['text-on-fill', 'status-being-made', 4.5, 'status Being made label'],
  ['text-on-fill', 'status-ready', 4.5, 'status Ready label'], ['text-on-fill', 'status-picked-up', 4.5, 'status Picked up label'],
  ['text-on-fill', 'status-cancelled', 4.5, 'status Canceled label'],
  ['action-primary', 'surface', 4.5, 'secondary button label on card'], ['action-primary', 'action-primary-subtle', 4.5, 'secondary label on hover tint'],
  ['text-link', 'surface', 4.5, 'link on card'], ['text-link', 'bg-page', 4.5, 'link on page'], ['text-link', 'selected-bg', 4.5, 'link on selected row'],
  ['text-link', 'info-subtle', 4.5, 'link on info banner'],
  ['text-inverse', 'surface-inverse', 4.5, 'tablet top bar text'],
  ['info-text', 'info-subtle', 4.5, 'info text'], ['success-text', 'success-subtle', 4.5, 'success text'],
  ['warning-text', 'warning-subtle', 4.5, 'warning text'], ['error-text', 'error-subtle', 4.5, 'error text'],
  ['neutral-text', 'neutral-subtle', 4.5, 'neutral text'],
  ['item-unavailable-text', 'item-unavailable-bg', 4.5, 'Unavailable tag'], ['item-unavailable-text', 'surface', 4.5, 'Unavailable text on card'],
  ['error-text', 'surface', 4.5, 'error text on card'], ['success-text', 'surface', 4.5, 'success text on card'],
  ['warning-text', 'attention-bg', 4.5, 'warning text on attention'],
  // UI parts and focus (3:1)
  ['border-control', 'surface', 3, 'input edge on card'], ['border-control', 'bg-page', 3, 'input edge on page'], ['border-control', 'surface-sunken', 3, 'input edge on sunken'],
  ['focus', 'surface', 3, 'focus ring on card'], ['focus', 'bg-page', 3, 'focus ring on page'], ['focus', 'surface-sunken', 3, 'focus ring on sunken'],
  ['focus', 'selected-bg', 3, 'focus ring on selected row'], ['focus', 'attention-bg', 3, 'focus ring on attention card'],
  ['focus', 'info-subtle', 3, 'focus ring on info banner'], ['focus', 'success-subtle', 3, 'focus ring on success banner'],
  ['focus', 'action-primary-subtle', 3, 'focus ring on tinted hover'],
  ['focus-inverse', 'surface-inverse', 3, 'focus ring on dark bar'],
  ['action-primary', 'bg-page', 3, 'primary fill vs page'], ['action-primary', 'surface', 3, 'primary fill vs card'], ['action-primary', 'selected-bg', 3, 'primary fill vs selected'],
  ['selected-border', 'surface', 3, 'selected border vs card'], ['selected-border', 'selected-bg', 3, 'selected border vs its fill'],
  ['attention-border', 'attention-bg', 3, 'attention edge vs tint'], ['attention-border', 'surface', 3, 'attention edge vs card'], ['attention-border', 'bg-page', 3, 'attention edge vs page'],
  ['status-received', 'surface', 3, 'status fill vs card'], ['status-being-made', 'surface', 3, 'status fill vs card'], ['status-ready', 'surface', 3, 'status fill vs card'],
  ['status-picked-up', 'surface', 3, 'status fill vs card'], ['status-cancelled', 'surface', 3, 'status fill vs card'],
  ['status-received', 'bg-page', 3, 'status fill vs page'], ['status-being-made', 'bg-page', 3, 'status fill vs page'], ['status-ready', 'bg-page', 3, 'status fill vs page'],
  ['status-picked-up', 'bg-page', 3, 'status fill vs page'], ['status-cancelled', 'bg-page', 3, 'status fill vs page'],
  ['status-received', 'attention-bg', 3, 'status fill vs attention card'], ['status-being-made', 'attention-bg', 3, 'status fill vs attention card'],
  ['status-ready', 'attention-bg', 3, 'status fill vs attention card'], ['status-picked-up', 'attention-bg', 3, 'status fill vs attention card'],
  ['status-cancelled', 'attention-bg', 3, 'status fill vs attention card'],
  ['info-strong', 'info-subtle', 3, 'info icon/edge'], ['success-strong', 'success-subtle', 3, 'success icon/edge'], ['error-strong', 'error-subtle', 3, 'error icon/edge'],
  ['warning-strong', 'warning-subtle', 3, 'warning icon/edge'],
  ['accent', 'surface-inverse', 3, 'accent on dark (logo, icon)'],
];

// ---- 3 & 4: computed styles ----
type TextSample = { text: string; fg: [number, number, number, number]; bg: RGB; size: number; weight: number; inDevice: boolean; path: string };

async function sampleText(page: Page): Promise<TextSample[]> {
  return page.evaluate(() => {
    const parse = (s: string) => {
      const m = s.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const effBg = (el: Element): [number, number, number] => {
      const layers: { r: number; g: number; b: number; a: number }[] = [];
      for (let n: Element | null = el; n; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
      }
      let cur: [number, number, number] = [255, 255, 255];
      for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
      return cur;
    };
    const path = (el: Element) => {
      const parts: string[] = [];
      for (let n: Element | null = el; n && parts.length < 3; n = n.parentElement)
        parts.unshift(n.tagName.toLowerCase() + (n.classList.length ? '.' + [...n.classList].join('.') : ''));
      return parts.join(' > ');
    };
    const out: any[] = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('svg') || el.closest('.gray') || el.closest(':disabled')) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
      if (!own.length) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
      const fg = parse(cs.color);
      if (!fg) continue;
      out.push({
        text: own.map((n) => (n.textContent ?? '').trim()).join(' ').slice(0, 40),
        fg: [fg.r, fg.g, fg.b, fg.a], bg: effBg(el), size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight),
        inDevice: !!el.closest('.device'), path: path(el),
      });
    }
    return out;
  });
}

test.describe('Contrast by script (design)', () => {
  for (const b of BOARDS) {
    test(`${b.name}: recompute every ratio`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(brandUrl(b.file));
      const tk = await readTokens(page);
      const names = await readSwatchNames(page);
      const tables = await readTables(page);
      expect(tables.length, 'contrast tables found').toBe(2);
      const missing = PROPS.filter((p) => !/^#[0-9A-F]{6}$/.test(tk[p]));
      expect.soft(missing, 'tokens that are not 6-digit hex in :root').toEqual([]);

      // 1. printed claims
      const { claims, unparsed } = auditClaims(b.key, tables, tk, names);
      const claimFlags = claims.filter((c) => c.verdict !== 'ok');
      expect.soft(claims.length, 'printed numbers checked').toBeGreaterThan(40);

      // 2. role audit
      const role = ROLE_PAIRS.map(([f, g, need, use]) => {
        const r = ratioHex(tk[f], tk[g]);
        return { fg: f, fgHex: tk[f], bg: g, bgHex: tk[g], need, use, ratio: r, ok: r >= need };
      });
      const roleFails = role.filter((r) => !r.ok);

      // 3. computed text
      const samples = await sampleText(page);
      const uniq = new Map<string, { s: TextSample; n: number; ratio: number; need: number; fgHex: string; bgHex: string }>();
      for (const s of samples) {
        const bg = s.bg;
        const fg: RGB = [s.fg[0] * s.fg[3] + bg[0] * (1 - s.fg[3]), s.fg[1] * s.fg[3] + bg[1] * (1 - s.fg[3]), s.fg[2] * s.fg[3] + bg[2] * (1 - s.fg[3])];
        const large = s.size >= 24 || (s.size >= 18.66 && s.weight >= 700);
        const need = large ? 3 : 4.5;
        const key = [toHex(fg), toHex(bg), need, s.inDevice].join('|');
        const ex = uniq.get(key);
        if (ex) ex.n++;
        else uniq.set(key, { s, n: 1, ratio: ratioRgb(fg, bg), need, fgHex: toHex(fg), bgHex: toHex(bg) });
      }
      const textRows = [...uniq.values()].sort((a, c) => a.ratio - c.ratio);
      const textFails = textRows.filter((r) => r.ratio < r.need);

      // 4. focus ring as drawn
      const focus: { el: string; ring: string; width: number; offset: number; bgHex: string; ratio: number; ok: boolean }[] = [];
      const seen = new Set<number>();
      for (let i = 0; i < 120; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const cs = getComputedStyle(el);
          const parse = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
          let cur: [number, number, number] = [255, 255, 255];
          const layers: any[] = [];
          for (let n: Element | null = el.parentElement; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
          for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
          const oc = parse(cs.outlineColor);
          return {
            idx: [...document.querySelectorAll('*')].indexOf(el),
            el: `${el.tagName.toLowerCase()}${el.classList.length ? '.' + [...el.classList].join('.') : ''} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 24)}"`,
            style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset),
            oc: oc ? [oc.r, oc.g, oc.b] : null, bg: cur,
          };
        });
        if (!f) continue;
        if (seen.has(f.idx)) break;
        seen.add(f.idx);
        if (f.style === 'none' || !f.oc) { focus.push({ el: f.el, ring: 'none', width: 0, offset: 0, bgHex: toHex(f.bg as RGB), ratio: 0, ok: false }); continue; }
        const r = ratioRgb(f.oc as RGB, f.bg as RGB);
        focus.push({ el: f.el, ring: toHex(f.oc as RGB), width: f.width, offset: f.offset, bgHex: toHex(f.bg as RGB), ratio: r, ok: r >= 3 && f.width >= 2 });
      }
      const focusFails = focus.filter((f) => !f.ok);

      // Logo ink vs its tile background (informational: logotypes are exempt from 1.4.3)
      const logo = await page.evaluate(() =>
        [...document.querySelectorAll('.logo-card .lv')].map((lv, i) => {
          const cs = getComputedStyle(lv);
          return { i, bg: cs.backgroundColor, ink: cs.getPropertyValue('--lg-ink').trim(), accent: cs.getPropertyValue('--lg-accent').trim(), cls: lv.className };
        }),
      );

      // 5. meaningful icons (svg.ic: stroke = currentColor) vs the background behind them (WCAG 1.4.11, 3:1)
      const iconRaw = await page.evaluate(() => {
        const parse = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
        const out: any[] = [];
        for (const s of document.querySelectorAll('svg.ic')) {
          if (s.closest('.gray')) continue;
          const r = s.getBoundingClientRect();
          if (r.width === 0) continue;
          const fg = parse(getComputedStyle(s).color)!;
          let cur: [number, number, number] = [255, 255, 255];
          const layers: any[] = [];
          for (let n: Element | null = s.parentElement; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
          for (const l of layers.reverse()) cur = [l.r * l.a + cur[0] * (1 - l.a), l.g * l.a + cur[1] * (1 - l.a), l.b * l.a + cur[2] * (1 - l.a)];
          const p = s.parentElement!;
          out.push({ fg: [fg.r, fg.g, fg.b], bg: cur, where: `${p.tagName.toLowerCase()}${p.classList.length ? '.' + [...p.classList].join('.') : ''} "${(p.textContent ?? '').trim().slice(0, 20)}"` });
        }
        return out;
      });
      const icons = iconRaw.map((i) => ({ ...i, ratio: ratioRgb(i.fg as RGB, i.bg as RGB), fgHex: toHex(i.fg as RGB), bgHex: toHex(i.bg as RGB) }));
      const iconFails = icons.filter((i) => i.ratio < 3);

      // ---- write the evidence ----
      ensureDir(contrastDir);
      const L: string[] = [];
      L.push(`# ${b.name}: contrast recomputed by script`, '', `Source file: docs/brand/level-brew/${b.file}. Formula: WCAG 2.x relative luminance, ratio = (L1+0.05)/(L2+0.05), exact (untruncated). Tolerance for UI's truncated numbers: ${TOL}.`, '');
      L.push('## Tokens read from :root', '', '| role | value |', '| --- | --- |', ...PROPS.map((p) => `| --color-${p} | ${tk[p]} |`), '');
      L.push(`## 1. Numbers printed on the board vs exact (${claims.length} numbers; ${claimFlags.length} flagged)`, '');
      L.push('| table | row | printed | closest computed pair | exact | exact minus printed | needs | board says | result |', '| --- | --- | ---: | --- | ---: | ---: | ---: | --- | --- |');
      for (const c of claims) L.push(`| ${c.table} | ${c.row.replace(/\|/g, '/')} | ${c.printed.toFixed(2)} | ${c.best} | ${c.exact.toFixed(3)} | ${c.diff.toFixed(3)} | ${c.needs} | ${c.aaSays} | ${c.verdict} |`);
      L.push('', `Rows the script could not resolve to two or more colours: ${unparsed.length ? unparsed.map((u) => `"${u}"`).join('; ') : 'none'}`, '');
      L.push(`## 2. Role audit from :root (${role.length} pairs; ${roleFails.length} below need)`, '', '| foreground | fg hex | background | bg hex | use | exact | needs | result |', '| --- | --- | --- | --- | --- | ---: | ---: | --- |');
      for (const r of role) L.push(`| ${r.fg} | ${r.fgHex} | ${r.bg} | ${r.bgHex} | ${r.use} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.ok ? 'ok' : 'BELOW NEED'} |`);
      L.push('', `## 3. Computed text colour vs effective background (${samples.length} text elements, ${uniq.size} unique combinations; ${textFails.length} below need)`, '');
      L.push('Large text (>= 24 px, or >= 18.66 px and bold) needs 3, other text 4.5. Disabled controls, svg text (logos) and the grayscale duplicate are skipped.', '', '| where | fg | bg | font px / weight | exact | needs | count | example | result |', '| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |');
      for (const r of textRows) L.push(`| ${r.s.inDevice ? 'mockup/sample' : 'board chrome'} | ${r.fgHex} | ${r.bgHex} | ${r.s.size} / ${r.s.weight} | ${r.ratio.toFixed(3)} | ${r.need} | ${r.n} | "${r.s.text.replace(/\|/g, '/')}" (${r.s.path}) | ${r.ratio >= r.need ? 'ok' : 'BELOW NEED'} |`);
      L.push('', `## 4. Focus ring as drawn when tabbing (${focus.length} stops; ${focusFails.length} fail)`, '', 'Ring colour vs the background of the element\'s parent (the ring sits outside the control). Needs 3 and a width of at least 2 px.', '', '| element | ring | width / offset | parent bg | exact | result |', '| --- | --- | --- | --- | ---: | --- |');
      for (const f of focus) L.push(`| ${f.el.replace(/\|/g, '/')} | ${f.ring} | ${f.width} / ${f.offset} | ${f.bgHex} | ${f.ratio.toFixed(3)} | ${f.ok ? 'ok' : 'FAIL'} |`);
      L.push('', `## 5. Icons (svg.ic) stroke colour vs the background behind them (${icons.length} icons; ${iconFails.length} below 3:1)`, '', '| icon in | stroke | behind | exact | result |', '| --- | --- | --- | ---: | --- |');
      for (const i of icons) L.push(`| ${i.where.replace(/\|/g, '/')} | ${i.fgHex} | ${i.bgHex} | ${i.ratio.toFixed(3)} | ${i.ratio >= 3 ? 'ok' : 'BELOW 3:1'} |`);
      L.push('', '## 6. Logo tile backgrounds (informational)', '', '```json', JSON.stringify(logo, null, 1), '```');
      writeFileSync(join(contrastDir, `${b.key}-contrast.md`), L.join('\n') + '\n');
      writeFileSync(join(contrastDir, `${b.key}-contrast.json`), JSON.stringify({ tk, claims, unparsed, role, textRows: textRows.map((r) => ({ ...r.s, ratio: r.ratio, need: r.need, n: r.n, fgHex: r.fgHex, bgHex: r.bgHex })), focus, logo }, null, 1));

      // ---- assertions ----
      expect.soft(claimFlags.map((c) => `${c.verdict}: ${c.row} printed ${c.printed} exact ${c.exact.toFixed(3)} (${c.best})`), 'printed numbers that differ by > 0.02 or fail AA').toEqual([]);
      expect.soft(unparsed, 'table rows the script could not resolve').toEqual([]);
      expect.soft(roleFails.map((r) => `${r.fg} on ${r.bg} (${r.use}): ${r.ratio.toFixed(3)} < ${r.need}`), 'role pairs below AA').toEqual([]);
      expect.soft(textFails.map((r) => `${r.fgHex} on ${r.bgHex} ${r.s.size}px "${r.s.text}" ${r.ratio.toFixed(2)} < ${r.need} (${r.s.path})`), 'rendered text below AA').toEqual([]);
      expect.soft(iconFails.map((i) => `${i.where}: icon ${i.fgHex} on ${i.bgHex} = ${i.ratio.toFixed(2)}`), 'icons below 3:1 against their background (WCAG 1.4.11)').toEqual([]);
      expect.soft(focusFails.map((f) => `${f.el} ring ${f.ring} ${f.width}px on ${f.bgHex}: ${f.ratio.toFixed(2)}`), 'focus rings below 3:1 or missing').toEqual([]);
    });
  }
});
