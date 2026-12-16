import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brandDir, ensureDir, contrastDir, ratioHex, trunc2, luminance, hexToRgb } from './helpers';
import { repoRoot } from '../lib/checks';

// Source: docs/brand/level-brew/direction-a-final-values.json (UI, 2026-12-14; same data as the .md),
// docs/design-system/tokens.css 0.3.1 (role list), WCAG 2.2 SC 1.4.3 (text 4.5:1), 1.4.11 (UI parts 3:1),
// and the Chief of Staff brief of 2026-12-14: recompute every pair by script with the exact WCAG formula in
// helpers.ts, flag any difference over 0.01 from UI's printed number, check the three claims, the palette and the roles.
// Output: docs/qa/level-brew-brand/contrast/a-final-values.md

type Pair = [string, string, string, number, number, string];
const data = JSON.parse(readFileSync(join(brandDir, 'direction-a-final-values.json'), 'utf8'));
const pairs = data.pairs as Pair[];
const palette = data.palette as { name: string; hex?: string; value?: string; L?: number }[];
const roles = data.roles as Record<string, string>;
const up = (s: string) => s.toUpperCase();
const out = ensureDir(contrastDir);

function tokensCssRoles(): string[] {
  const css = readFileSync(join(repoRoot, 'docs', 'design-system', 'tokens.css'), 'utf8');
  // only the "2. COLOUR ROLES" section
  // QA fix 2026-12-14: tokens.css 0.8.0 heads the section "2. COLOR ROLES" (US spelling); accept both.
  const start = css.search(/2\. COLOU?R ROLES/);
  const end = css.indexOf('3. TYPOGRAPHY');
  const sec = css.slice(start, end);
  return [...sec.matchAll(/^\s*(--color-[a-z0-9-]+)\s*:/gm)].map((m) => m[1]);
}

test.describe('Direction A final values (data)', () => {
  test('every pair recomputed: UI number vs exact, threshold, pass/fail', () => {
    const rows: string[] = [];
    const mismatches: string[] = [];
    const failing: string[] = [];
    const truncDiffs: string[] = [];
    let maxDiff = 0;
    let minMargin = Infinity;
    let minMarginId = '';
    const ids = new Set<string>();
    for (const [id, fg, bg, need, printed, use] of pairs) {
      expect.soft(ids.has(id), `duplicate pair id ${id}`).toBe(false);
      ids.add(id);
      expect.soft(fg, `${id} fg hex format`).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect.soft(bg, `${id} bg hex format`).toMatch(/^#[0-9A-Fa-f]{6}$/);
      const exact = ratioHex(fg, bg);
      const diff = Math.abs(exact - printed);
      maxDiff = Math.max(maxDiff, diff);
      const pass = exact >= need;
      const margin = exact - need;
      if (margin < minMargin) { minMargin = margin; minMarginId = id; }
      const flag = diff > 0.01 + 1e-9;
      if (flag) mismatches.push(`| ${id} | ${fg} on ${bg} | ${printed.toFixed(2)} | ${exact.toFixed(4)} | ${diff.toFixed(4)} | ${use} |`);
      if (trunc2(exact) !== printed) truncDiffs.push(`${id} printed ${printed.toFixed(2)}, floor(exact) ${trunc2(exact).toFixed(2)} (exact ${exact.toFixed(4)})`);
      if (!pass) failing.push(`| ${id} | ${fg} on ${bg} | ${need} | ${exact.toFixed(4)} | ${use} |`);
      rows.push(`| ${id} | ${fg} | ${bg} | ${need} | ${printed.toFixed(2)} | ${exact.toFixed(4)} | ${diff.toFixed(4)} | ${pass ? 'pass' : 'FAIL'} | ${use} |`);
      expect.soft(diff, `${id} ${fg} on ${bg}: UI printed ${printed}, exact ${exact.toFixed(4)}`).toBeLessThanOrEqual(0.01 + 1e-9);
      expect.soft(exact, `${id} ${fg} on ${bg} needs ${need}`).toBeGreaterThanOrEqual(need);
      expect.soft([3, 4.5], `${id} threshold is 3 or 4.5`).toContain(need);
      expect.soft(id.startsWith('T') ? need : 3, `${id}: T pairs need 4.5, U pairs need 3`).toBe(id.startsWith('T') ? 4.5 : 3);
    }
    // exempt / not relied on / link vs body
    const extra: string[] = [];
    for (const e of data.exempt) extra.push(`exempt ${e.id} ${e.foreground} on ${e.background}: printed ${e.ratio}, exact ${ratioHex(e.foreground, e.background).toFixed(4)}`);
    for (const e of data.notRelied) extra.push(`not relied ${e.foreground} on ${e.background}: printed ${e.ratio}, exact ${ratioHex(e.foreground, e.background).toFixed(4)}`);
    const lb = data.linkVsBodyText;
    extra.push(`link vs body ${lb.link} / ${lb.text}: printed ${lb.ratio}, exact ${ratioHex(lb.link, lb.text).toFixed(4)} (needs 3 or underline)`);
    for (const e of data.exempt) expect.soft(Math.abs(ratioHex(e.foreground, e.background) - e.ratio), `exempt ${e.id}`).toBeLessThanOrEqual(0.01 + 1e-9);
    for (const e of data.notRelied) expect.soft(Math.abs(ratioHex(e.foreground, e.background) - e.ratio), `notRelied ${e.foreground}/${e.background}`).toBeLessThanOrEqual(0.01 + 1e-9);
    expect.soft(Math.abs(ratioHex(lb.link, lb.text) - lb.ratio), 'link vs body').toBeLessThanOrEqual(0.01 + 1e-9);

    // informational: role-based matrix, combos below threshold that UI did not list
    const hexOf = (role: string) => {
      const p = palette.find((x) => x.name === roles[role]);
      return p?.hex ? up(p.hex) : undefined;
    };
    const listed = new Set(pairs.map((p) => `${up(p[1])}|${up(p[2])}`));
    const textRoles = ['--color-text', '--color-text-muted', '--color-text-link', '--color-info-text', '--color-success-text', '--color-warning-text', '--color-error-text', '--color-neutral-text', '--color-item-unavailable-text', '--color-item-swapped-text', '--color-item-refunded-text'];
    const bgRoles = ['--color-surface', '--color-bg-page', '--color-surface-sunken', '--color-selected-bg', '--color-action-primary-subtle', '--color-info-subtle', '--color-success-subtle', '--color-warning-subtle', '--color-error-subtle', '--color-neutral-subtle', '--color-attention-bg', '--color-flag-bg', '--color-surface-disabled'];
    const uiRoles = ['--color-border-control', '--color-focus', '--color-selected-border', '--color-info-strong', '--color-success-strong', '--color-warning-strong', '--color-error-strong', '--color-neutral-strong', '--color-attention-border', '--color-flag-border', '--color-flag-icon', '--color-status-received', '--color-status-being-made', '--color-status-ready', '--color-status-picked-up', '--color-status-cancelled'];
    const fillRoles = ['--color-action-primary', '--color-action-primary-hover', '--color-action-primary-active', '--color-action-destructive', '--color-action-destructive-hover', '--color-action-destructive-active', '--color-status-received', '--color-status-being-made', '--color-status-ready', '--color-status-picked-up', '--color-status-cancelled'];
    const matrixBelow: string[] = [];
    const matrixUnlisted: number[] = [];
    for (const t of textRoles) for (const b of bgRoles) {
      const f = hexOf(t), g = hexOf(b);
      if (!f || !g || f === g) continue;
      const r = ratioHex(f, g);
      if (r < 4.5) matrixBelow.push(`| text | ${t} ${f} | ${b} ${g} | ${r.toFixed(2)} | ${listed.has(`${f}|${g}`) ? 'listed by UI' : 'not listed'} |`);
    }
    for (const f of fillRoles) {
      const r = ratioHex(hexOf('--color-text-on-fill')!, hexOf(f)!);
      if (r < 4.5) matrixBelow.push(`| text on fill | --color-text-on-fill | ${f} ${hexOf(f)} | ${r.toFixed(2)} | n/a |`);
    }
    for (const u of uiRoles) for (const b of bgRoles) {
      const f = hexOf(u), g = hexOf(b);
      if (!f || !g || f === g) continue;
      const r = ratioHex(f, g);
      if (r < 3) matrixBelow.push(`| ui | ${u} ${f} | ${b} ${g} | ${r.toFixed(2)} | ${listed.has(`${f}|${g}`) ? 'listed by UI' : 'not listed'} |`);
    }
    void matrixUnlisted;

    const md = [
      '# Direction A final values: every pair recomputed by script',
      '',
      `Run by tests/qa/level-brew-brand/final-values.spec.ts. Formula: helpers.ts (WCAG 2.x relative luminance). Pairs: ${pairs.length}. Max |UI - exact|: ${maxDiff.toFixed(4)}. Thinnest margin over threshold: ${minMargin.toFixed(4)} (${minMarginId}).`,
      '',
      `## Mismatches over 0.01 (${mismatches.length})`,
      mismatches.length ? '| Pair | Colors | UI number | Exact | Diff | Use |\n| --- | --- | --- | --- | --- | --- |\n' + mismatches.join('\n') : 'None.',
      '',
      `## Failing pairs (exact < need) (${failing.length})`,
      failing.length ? '| Pair | Colors | Need | Exact | Use |\n| --- | --- | --- | --- | --- |\n' + failing.join('\n') : 'None.',
      '',
      `## Pairs where UI's number is not the round-down (floor, 2 dp) of the exact ratio (${truncDiffs.length})`,
      truncDiffs.length ? truncDiffs.map((s) => '- ' + s).join('\n') : 'None.',
      '',
      '## Exempt, not relied on, link vs body',
      extra.map((s) => '- ' + s).join('\n'),
      '',
      '## Role matrix: combinations below threshold (informational; UI lists only the pairs it uses)',
      matrixBelow.length ? '| Kind | Foreground | Background | Ratio | In UI list? |\n| --- | --- | --- | --- | --- |\n' + matrixBelow.join('\n') : 'None.',
      '',
      '## All pairs',
      '| Id | Foreground | Background | Need | UI | Exact | Diff | Result | Use |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
      '',
    ].join('\n');
    writeFileSync(join(out, 'a-final-values.md'), md);
    test.info().annotations.push({ type: 'pairs', description: `${pairs.length} pairs, ${mismatches.length} mismatches, ${failing.length} failing, max diff ${maxDiff.toFixed(4)}` });
  });

  test('the claims UI made', () => {
    const p = (id: string) => pairs.find((x) => x[0] === id)!;
    const r = (id: string) => ratioHex(p(id)[1], p(id)[2]);
    // link on selected row 4.93
    expect.soft(trunc2(r('T39')), 'link #086090 on selected-bg is 4.93').toBe(4.93);
    // link lowest on any surface 4.80
    const link = pairs.filter((x) => up(x[1]) === '#086090' && x[0].startsWith('T'));
    const lowestLink = Math.min(...link.map((x) => ratioHex(x[1], x[2])));
    expect.soft(trunc2(lowestLink), 'lowest link ratio on any listed surface is 4.80').toBe(4.80);
    // lowest over every background color in the palette that is a surface/subtle fill
    const surfaces = ['--palette-cream-50', '--palette-cream-100', '--palette-cream-200', '--palette-cream-400', '--palette-toffee-100', '--palette-slate-50', '--palette-moss-50', '--palette-cherry-50', '--palette-amber-100'];
    const lowestAny = Math.min(...surfaces.map((n) => ratioHex('#086090', palette.find((x) => x.name === n)!.hex!)));
    expect.soft(trunc2(lowestAny), 'lowest link ratio over all light palette surfaces').toBe(4.80);
    // destructive-active vs white
    expect.soft(trunc2(ratioHex('#680020', '#FFFFFF')), '#680020 vs white is 13.04').toBe(13.04);
    expect.soft(roles['--color-action-destructive-active'], 'destructive-active maps to cherry-900').toBe('--palette-cherry-900');
    // muted on blocked-option (surface-disabled) fill
    expect.soft(trunc2(ratioHex('#685848', '#E0D8C8')), 'muted on surface-disabled is 4.81').toBe(4.81);
    // focus: #086090 lowest 4.35+, board value #0868A0 lowest 4.35
    const focusBgs = pairs.filter((x) => x[0].startsWith('U5') || x[0].startsWith('U6') || x[0].startsWith('U7') || x[0] === 'U8').map((x) => x[2]);
    const lowFocus = Math.min(...focusBgs.map((b) => ratioHex('#086090', b)));
    const lowBoard = Math.min(...focusBgs.map((b) => ratioHex('#0868A0', b)));
    expect.soft(lowFocus, 'focus #086090 lowest is at least 4.35').toBeGreaterThanOrEqual(4.35);
    // QA fix 2026-12-14: UI corrected its own claim in direction-a-final-values.md (top note): the board value
    // #0868A0 is lowest 4.23 over every focus pair; 4.35 is the selected-background figure only.
    expect.soft(trunc2(lowBoard), 'board value #0868A0 lowest over every focus pair is 4.23 (UI corrected note)').toBe(4.23);
    expect.soft(trunc2(ratioHex('#0868A0', '#F0D8B8')), 'board value #0868A0 on selected-bg is 4.35').toBe(4.35);
    test.info().annotations.push({ type: 'claims', description: `T39 ${r('T39').toFixed(4)}, lowest link ${lowestLink.toFixed(4)} / ${lowestAny.toFixed(4)}, #680020 ${ratioHex('#680020', '#FFFFFF').toFixed(4)}, T15 ${r('T15').toFixed(4)}, focus 086090 low ${lowFocus.toFixed(4)}, board 0868A0 low ${lowBoard.toFixed(4)}` });
  });

  test('palette: names unique, hex format, every role names a palette entry, luminance matches', () => {
    const names = palette.map((x) => x.name);
    expect.soft(new Set(names).size, `duplicate palette names: ${names.filter((n, i) => names.indexOf(n) !== i)}`).toBe(names.length);
    const hexes = palette.filter((x) => x.hex).map((x) => up(x.hex!));
    expect.soft(new Set(hexes).size, `duplicate palette hex values: ${hexes.filter((n, i) => hexes.indexOf(n) !== i)}`).toBe(hexes.length);
    for (const e of palette) {
      if (e.hex) {
        expect.soft(e.hex, `${e.name} hex format`).toMatch(/^#[0-9A-F]{6}$/);
        if (e.L !== undefined) expect.soft(Math.abs(luminance(hexToRgb(e.hex)) - e.L), `${e.name} L ${e.L} vs ${luminance(hexToRgb(e.hex)).toFixed(6)}`).toBeLessThan(0.0001);
      } else {
        expect.soft(e.value, `${e.name} has a value`).toBeTruthy();
      }
    }
    const set = new Set(names);
    for (const [role, target] of Object.entries(roles)) expect.soft(set.has(target), `${role} -> ${target} exists in palette`).toBe(true);
    // every pair color is a palette hex
    const hs = new Set(hexes);
    for (const [id, fg, bg] of pairs) {
      expect.soft(hs.has(up(fg)), `${id} fg ${fg} in palette`).toBe(true);
      expect.soft(hs.has(up(bg)), `${id} bg ${bg} in palette`).toBe(true);
    }
    const used = new Set(Object.values(roles));
    const unused = names.filter((n) => !used.has(n));
    test.info().annotations.push({ type: 'palette', description: `${names.length} entries; unused by any role: ${unused.join(', ') || 'none'}` });
  });

  test('roles: compare with tokens.css colour roles', () => {
    const css = tokensCssRoles();
    const file = Object.keys(roles);
    const missing = css.filter((r) => !file.includes(r));
    const extra = file.filter((r) => !css.includes(r));
    const newRoles = data.newRoles as string[];
    const md = [
      '# Direction A final values: roles vs tokens.css 0.3.1',
      '',
      `tokens.css colour roles: ${css.length}. Values file roles: ${file.length}.`,
      `Missing from the values file (in tokens.css, not in file): ${missing.length ? missing.join(', ') : 'none'}`,
      `Extra in the values file (not in tokens.css colour section): ${extra.length ? extra.join(', ') : 'none'}`,
      `UI's declared newRoles: ${newRoles.join(', ')}`,
      `Declared new but absent from roles{}: ${newRoles.filter((n) => !file.includes(n) && !(data.type && n in data.type)).join(', ') || 'none (font-family-display is in "type")'}`,
      '',
    ].join('\n');
    writeFileSync(join(out, 'a-final-values-roles.md'), md);
    expect.soft(missing, `roles in tokens.css missing from the values file`).toEqual([]);
    expect.soft(extra, `roles in the values file not in tokens.css`).toEqual([]);
    test.info().annotations.push({ type: 'roles', description: `missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}` });
  });
});
