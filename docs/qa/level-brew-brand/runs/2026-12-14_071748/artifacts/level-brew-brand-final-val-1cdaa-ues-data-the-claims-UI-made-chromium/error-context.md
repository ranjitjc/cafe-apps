# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/final-values.spec.ts >> Direction A final values (data) >> the claims UI made
- Location: level-brew-brand/final-values.spec.ts:131:3

# Error details

```
Error: board value #0868A0 lowest is 4.35

expect(received).toBe(expected) // Object.is equality

Expected: 4.35
Received: 4.23
```

# Test source

```ts
  54  |       if (!pass) failing.push(`| ${id} | ${fg} on ${bg} | ${need} | ${exact.toFixed(4)} | ${use} |`);
  55  |       rows.push(`| ${id} | ${fg} | ${bg} | ${need} | ${printed.toFixed(2)} | ${exact.toFixed(4)} | ${diff.toFixed(4)} | ${pass ? 'pass' : 'FAIL'} | ${use} |`);
  56  |       expect.soft(diff, `${id} ${fg} on ${bg}: UI printed ${printed}, exact ${exact.toFixed(4)}`).toBeLessThanOrEqual(0.01 + 1e-9);
  57  |       expect.soft(exact, `${id} ${fg} on ${bg} needs ${need}`).toBeGreaterThanOrEqual(need);
  58  |       expect.soft([3, 4.5], `${id} threshold is 3 or 4.5`).toContain(need);
  59  |       expect.soft(id.startsWith('T') ? need : 3, `${id}: T pairs need 4.5, U pairs need 3`).toBe(id.startsWith('T') ? 4.5 : 3);
  60  |     }
  61  |     // exempt / not relied on / link vs body
  62  |     const extra: string[] = [];
  63  |     for (const e of data.exempt) extra.push(`exempt ${e.id} ${e.foreground} on ${e.background}: printed ${e.ratio}, exact ${ratioHex(e.foreground, e.background).toFixed(4)}`);
  64  |     for (const e of data.notRelied) extra.push(`not relied ${e.foreground} on ${e.background}: printed ${e.ratio}, exact ${ratioHex(e.foreground, e.background).toFixed(4)}`);
  65  |     const lb = data.linkVsBodyText;
  66  |     extra.push(`link vs body ${lb.link} / ${lb.text}: printed ${lb.ratio}, exact ${ratioHex(lb.link, lb.text).toFixed(4)} (needs 3 or underline)`);
  67  |     for (const e of data.exempt) expect.soft(Math.abs(ratioHex(e.foreground, e.background) - e.ratio), `exempt ${e.id}`).toBeLessThanOrEqual(0.01 + 1e-9);
  68  |     for (const e of data.notRelied) expect.soft(Math.abs(ratioHex(e.foreground, e.background) - e.ratio), `notRelied ${e.foreground}/${e.background}`).toBeLessThanOrEqual(0.01 + 1e-9);
  69  |     expect.soft(Math.abs(ratioHex(lb.link, lb.text) - lb.ratio), 'link vs body').toBeLessThanOrEqual(0.01 + 1e-9);
  70  | 
  71  |     // informational: role-based matrix, combos below threshold that UI did not list
  72  |     const hexOf = (role: string) => {
  73  |       const p = palette.find((x) => x.name === roles[role]);
  74  |       return p?.hex ? up(p.hex) : undefined;
  75  |     };
  76  |     const listed = new Set(pairs.map((p) => `${up(p[1])}|${up(p[2])}`));
  77  |     const textRoles = ['--color-text', '--color-text-muted', '--color-text-link', '--color-info-text', '--color-success-text', '--color-warning-text', '--color-error-text', '--color-neutral-text', '--color-item-unavailable-text', '--color-item-swapped-text', '--color-item-refunded-text'];
  78  |     const bgRoles = ['--color-surface', '--color-bg-page', '--color-surface-sunken', '--color-selected-bg', '--color-action-primary-subtle', '--color-info-subtle', '--color-success-subtle', '--color-warning-subtle', '--color-error-subtle', '--color-neutral-subtle', '--color-attention-bg', '--color-flag-bg', '--color-surface-disabled'];
  79  |     const uiRoles = ['--color-border-control', '--color-focus', '--color-selected-border', '--color-info-strong', '--color-success-strong', '--color-warning-strong', '--color-error-strong', '--color-neutral-strong', '--color-attention-border', '--color-flag-border', '--color-flag-icon', '--color-status-received', '--color-status-being-made', '--color-status-ready', '--color-status-picked-up', '--color-status-cancelled'];
  80  |     const fillRoles = ['--color-action-primary', '--color-action-primary-hover', '--color-action-primary-active', '--color-action-destructive', '--color-action-destructive-hover', '--color-action-destructive-active', '--color-status-received', '--color-status-being-made', '--color-status-ready', '--color-status-picked-up', '--color-status-cancelled'];
  81  |     const matrixBelow: string[] = [];
  82  |     const matrixUnlisted: number[] = [];
  83  |     for (const t of textRoles) for (const b of bgRoles) {
  84  |       const f = hexOf(t), g = hexOf(b);
  85  |       if (!f || !g || f === g) continue;
  86  |       const r = ratioHex(f, g);
  87  |       if (r < 4.5) matrixBelow.push(`| text | ${t} ${f} | ${b} ${g} | ${r.toFixed(2)} | ${listed.has(`${f}|${g}`) ? 'listed by UI' : 'not listed'} |`);
  88  |     }
  89  |     for (const f of fillRoles) {
  90  |       const r = ratioHex(hexOf('--color-text-on-fill')!, hexOf(f)!);
  91  |       if (r < 4.5) matrixBelow.push(`| text on fill | --color-text-on-fill | ${f} ${hexOf(f)} | ${r.toFixed(2)} | n/a |`);
  92  |     }
  93  |     for (const u of uiRoles) for (const b of bgRoles) {
  94  |       const f = hexOf(u), g = hexOf(b);
  95  |       if (!f || !g || f === g) continue;
  96  |       const r = ratioHex(f, g);
  97  |       if (r < 3) matrixBelow.push(`| ui | ${u} ${f} | ${b} ${g} | ${r.toFixed(2)} | ${listed.has(`${f}|${g}`) ? 'listed by UI' : 'not listed'} |`);
  98  |     }
  99  |     void matrixUnlisted;
  100 | 
  101 |     const md = [
  102 |       '# Direction A final values: every pair recomputed by script',
  103 |       '',
  104 |       `Run by tests/qa/level-brew-brand/final-values.spec.ts. Formula: helpers.ts (WCAG 2.x relative luminance). Pairs: ${pairs.length}. Max |UI - exact|: ${maxDiff.toFixed(4)}. Thinnest margin over threshold: ${minMargin.toFixed(4)} (${minMarginId}).`,
  105 |       '',
  106 |       `## Mismatches over 0.01 (${mismatches.length})`,
  107 |       mismatches.length ? '| Pair | Colors | UI number | Exact | Diff | Use |\n| --- | --- | --- | --- | --- | --- |\n' + mismatches.join('\n') : 'None.',
  108 |       '',
  109 |       `## Failing pairs (exact < need) (${failing.length})`,
  110 |       failing.length ? '| Pair | Colors | Need | Exact | Use |\n| --- | --- | --- | --- | --- |\n' + failing.join('\n') : 'None.',
  111 |       '',
  112 |       `## Pairs where UI's number is not the round-down (floor, 2 dp) of the exact ratio (${truncDiffs.length})`,
  113 |       truncDiffs.length ? truncDiffs.map((s) => '- ' + s).join('\n') : 'None.',
  114 |       '',
  115 |       '## Exempt, not relied on, link vs body',
  116 |       extra.map((s) => '- ' + s).join('\n'),
  117 |       '',
  118 |       '## Role matrix: combinations below threshold (informational; UI lists only the pairs it uses)',
  119 |       matrixBelow.length ? '| Kind | Foreground | Background | Ratio | In UI list? |\n| --- | --- | --- | --- | --- |\n' + matrixBelow.join('\n') : 'None.',
  120 |       '',
  121 |       '## All pairs',
  122 |       '| Id | Foreground | Background | Need | UI | Exact | Diff | Result | Use |',
  123 |       '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  124 |       ...rows,
  125 |       '',
  126 |     ].join('\n');
  127 |     writeFileSync(join(out, 'a-final-values.md'), md);
  128 |     test.info().annotations.push({ type: 'pairs', description: `${pairs.length} pairs, ${mismatches.length} mismatches, ${failing.length} failing, max diff ${maxDiff.toFixed(4)}` });
  129 |   });
  130 | 
  131 |   test('the claims UI made', () => {
  132 |     const p = (id: string) => pairs.find((x) => x[0] === id)!;
  133 |     const r = (id: string) => ratioHex(p(id)[1], p(id)[2]);
  134 |     // link on selected row 4.93
  135 |     expect.soft(trunc2(r('T39')), 'link #086090 on selected-bg is 4.93').toBe(4.93);
  136 |     // link lowest on any surface 4.80
  137 |     const link = pairs.filter((x) => up(x[1]) === '#086090' && x[0].startsWith('T'));
  138 |     const lowestLink = Math.min(...link.map((x) => ratioHex(x[1], x[2])));
  139 |     expect.soft(trunc2(lowestLink), 'lowest link ratio on any listed surface is 4.80').toBe(4.80);
  140 |     // lowest over every background color in the palette that is a surface/subtle fill
  141 |     const surfaces = ['--palette-cream-50', '--palette-cream-100', '--palette-cream-200', '--palette-cream-400', '--palette-toffee-100', '--palette-slate-50', '--palette-moss-50', '--palette-cherry-50', '--palette-amber-100'];
  142 |     const lowestAny = Math.min(...surfaces.map((n) => ratioHex('#086090', palette.find((x) => x.name === n)!.hex!)));
  143 |     expect.soft(trunc2(lowestAny), 'lowest link ratio over all light palette surfaces').toBe(4.80);
  144 |     // destructive-active vs white
  145 |     expect.soft(trunc2(ratioHex('#680020', '#FFFFFF')), '#680020 vs white is 13.04').toBe(13.04);
  146 |     expect.soft(roles['--color-action-destructive-active'], 'destructive-active maps to cherry-900').toBe('--palette-cherry-900');
  147 |     // muted on blocked-option (surface-disabled) fill
  148 |     expect.soft(trunc2(ratioHex('#685848', '#E0D8C8')), 'muted on surface-disabled is 4.81').toBe(4.81);
  149 |     // focus: #086090 lowest 4.35+, board value #0868A0 lowest 4.35
  150 |     const focusBgs = pairs.filter((x) => x[0].startsWith('U5') || x[0].startsWith('U6') || x[0].startsWith('U7') || x[0] === 'U8').map((x) => x[2]);
  151 |     const lowFocus = Math.min(...focusBgs.map((b) => ratioHex('#086090', b)));
  152 |     const lowBoard = Math.min(...focusBgs.map((b) => ratioHex('#0868A0', b)));
  153 |     expect.soft(lowFocus, 'focus #086090 lowest is at least 4.35').toBeGreaterThanOrEqual(4.35);
> 154 |     expect.soft(trunc2(lowBoard), 'board value #0868A0 lowest is 4.35').toBe(4.35);
      |                                                                         ^ Error: board value #0868A0 lowest is 4.35
  155 |     test.info().annotations.push({ type: 'claims', description: `T39 ${r('T39').toFixed(4)}, lowest link ${lowestLink.toFixed(4)} / ${lowestAny.toFixed(4)}, #680020 ${ratioHex('#680020', '#FFFFFF').toFixed(4)}, T15 ${r('T15').toFixed(4)}, focus 086090 low ${lowFocus.toFixed(4)}, board 0868A0 low ${lowBoard.toFixed(4)}` });
  156 |   });
  157 | 
  158 |   test('palette: names unique, hex format, every role names a palette entry, luminance matches', () => {
  159 |     const names = palette.map((x) => x.name);
  160 |     expect.soft(new Set(names).size, `duplicate palette names: ${names.filter((n, i) => names.indexOf(n) !== i)}`).toBe(names.length);
  161 |     const hexes = palette.filter((x) => x.hex).map((x) => up(x.hex!));
  162 |     expect.soft(new Set(hexes).size, `duplicate palette hex values: ${hexes.filter((n, i) => hexes.indexOf(n) !== i)}`).toBe(hexes.length);
  163 |     for (const e of palette) {
  164 |       if (e.hex) {
  165 |         expect.soft(e.hex, `${e.name} hex format`).toMatch(/^#[0-9A-F]{6}$/);
  166 |         if (e.L !== undefined) expect.soft(Math.abs(luminance(hexToRgb(e.hex)) - e.L), `${e.name} L ${e.L} vs ${luminance(hexToRgb(e.hex)).toFixed(6)}`).toBeLessThan(0.0001);
  167 |       } else {
  168 |         expect.soft(e.value, `${e.name} has a value`).toBeTruthy();
  169 |       }
  170 |     }
  171 |     const set = new Set(names);
  172 |     for (const [role, target] of Object.entries(roles)) expect.soft(set.has(target), `${role} -> ${target} exists in palette`).toBe(true);
  173 |     // every pair color is a palette hex
  174 |     const hs = new Set(hexes);
  175 |     for (const [id, fg, bg] of pairs) {
  176 |       expect.soft(hs.has(up(fg)), `${id} fg ${fg} in palette`).toBe(true);
  177 |       expect.soft(hs.has(up(bg)), `${id} bg ${bg} in palette`).toBe(true);
  178 |     }
  179 |     const used = new Set(Object.values(roles));
  180 |     const unused = names.filter((n) => !used.has(n));
  181 |     test.info().annotations.push({ type: 'palette', description: `${names.length} entries; unused by any role: ${unused.join(', ') || 'none'}` });
  182 |   });
  183 | 
  184 |   test('roles: compare with tokens.css colour roles', () => {
  185 |     const css = tokensCssRoles();
  186 |     const file = Object.keys(roles);
  187 |     const missing = css.filter((r) => !file.includes(r));
  188 |     const extra = file.filter((r) => !css.includes(r));
  189 |     const newRoles = data.newRoles as string[];
  190 |     const md = [
  191 |       '# Direction A final values: roles vs tokens.css 0.3.1',
  192 |       '',
  193 |       `tokens.css colour roles: ${css.length}. Values file roles: ${file.length}.`,
  194 |       `Missing from the values file (in tokens.css, not in file): ${missing.length ? missing.join(', ') : 'none'}`,
  195 |       `Extra in the values file (not in tokens.css colour section): ${extra.length ? extra.join(', ') : 'none'}`,
  196 |       `UI's declared newRoles: ${newRoles.join(', ')}`,
  197 |       `Declared new but absent from roles{}: ${newRoles.filter((n) => !file.includes(n) && !(data.type && n in data.type)).join(', ') || 'none (font-family-display is in "type")'}`,
  198 |       '',
  199 |     ].join('\n');
  200 |     writeFileSync(join(out, 'a-final-values-roles.md'), md);
  201 |     expect.soft(missing, `roles in tokens.css missing from the values file`).toEqual([]);
  202 |     expect.soft(extra, `roles in the values file not in tokens.css`).toEqual([]);
  203 |     test.info().annotations.push({ type: 'roles', description: `missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}` });
  204 |   });
  205 | });
  206 | 
```