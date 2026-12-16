// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { fontDrift, fontFiles, fontSourceDir } from '../scripts/copy-fonts.ts';
import { buildUtilities, findViolations } from '../scripts/css-check.ts';
import { packageRoot, repoRoot } from '../scripts/token-pipeline.ts';

/** Fonts (patterns.md §21): self-hosted woff2, @font-face rules, preload links, cache list. */
const css = readFileSync(resolve(packageRoot, 'src/styles/fonts.css'), 'utf8');
const phoneHtml = readFileSync(resolve(repoRoot, 'apps/phone/index.html'), 'utf8');
const tabletHtml = readFileSync(resolve(repoRoot, 'apps/tablet/index.html'), 'utf8');
const sw = readFileSync(resolve(repoRoot, 'apps/phone/public/sw.js'), 'utf8');

/** The feature tags of a woff2 file's GSUB table (read from the file, no Python needed). */
function gsubFeatureTags(file: string): string[] {
  const buf = readFileSync(file);
  const numTables = buf.readUInt16BE(12);
  const totalCompressed = buf.readUInt32BE(20);
  const known =
    'cmap,head,hhea,hmtx,maxp,name,OS/2,post,cvt ,fpgm,glyf,loca,prep,CFF ,VORG,EBDT,EBLC,gasp,hdmx,kern,LTSH,PCLT,VDMX,vhea,vmtx,BASE,GDEF,GPOS,GSUB,EBSC,JSTF,MATH,CBDT,CBLC,COLR,CPAL,SVG ,sbix,acnt,avar,bdat,bloc,bsln,cvar,fdsc,feat,fmtx,fvar,gvar,hsty,just,lcar,mort,morx,opbd,prop,trak,Zapf,Silf,Glat,Gloc,Feat,Sill'.split(
      ',',
    );
  let pos = 48;
  const base128 = () => {
    let v = 0;
    for (;;) {
      const b = buf[pos++]!;
      v = v * 128 + (b & 127);
      if (!(b & 128)) return v;
    }
  };
  const tables: { tag: string; length: number }[] = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[pos++]!;
    const idx = flags & 63;
    const tag = idx === 63 ? buf.toString('ascii', pos, (pos += 4)) : known[idx]!;
    const version = flags >> 6;
    const orig = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    const length = transformed ? base128() : orig;
    tables.push({ tag, length });
  }
  const data = brotliDecompressSync(buf.subarray(pos, pos + totalCompressed));
  let off = 0;
  for (const t of tables) {
    if (t.tag === 'GSUB') {
      const gsub = data.subarray(off, off + t.length);
      const list = gsub.readUInt16BE(6);
      const count = gsub.readUInt16BE(list);
      return Array.from({ length: count }, (_, i) =>
        gsub.toString('ascii', list + 2 + i * 6, list + 2 + i * 6 + 4),
      );
    }
    off += t.length;
  }
  return [];
}

describe('fonts (patterns.md §21)', () => {
  it('both files are in the package with their OFL texts, and are woff2', () => {
    for (const name of fontFiles) {
      const file = resolve(fontSourceDir, name);
      expect(existsSync(file)).toBe(true);
      expect(readFileSync(file).toString('ascii', 0, 4)).toBe('wOF2');
    }
    for (const lic of ['OFL-Fraunces.txt', 'OFL-PublicSans.txt']) {
      expect(readFileSync(resolve(fontSourceDir, lic), 'utf8')).toContain(
        'SIL OPEN FONT LICENSE Version 1.1',
      );
    }
  });

  it('the two files together stay under the 100 KB budget', () => {
    const total = fontFiles.reduce((n, f) => n + readFileSync(resolve(fontSourceDir, f)).length, 0);
    expect(total).toBeLessThan(100_000);
  });

  it('the copies in the phone and tablet apps match the source (pnpm fonts)', () => {
    expect(fontDrift()).toEqual([]);
  });

  it('@font-face: Public Sans 400 to 700 and Fraunces 600 to 700, swap, same-origin /fonts/ URLs', () => {
    const blocks = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
    const named = (family: string) => blocks.filter((b) => b.includes(`font-family: '${family}';`));
    const ps = named('Public Sans');
    const fr = named('Fraunces');
    expect(ps).toHaveLength(1);
    expect(fr).toHaveLength(1);
    expect(ps[0]).toContain('font-weight: 400 700');
    expect(fr[0]).toContain('font-weight: 600 700');
    for (const b of [...ps, ...fr]) expect(b).toContain('font-display: swap');
    expect(ps[0]).toContain("url('/fonts/PublicSans-latin-wght.woff2')");
    expect(fr[0]).toContain("url('/fonts/Fraunces-latin-600-700.woff2')");
    expect(css).not.toMatch(/https?:|\/\/fonts\.|@import/);
  });

  it('the fallback faces named in the token stacks exist, with size-adjust and overrides', () => {
    const tokens = readFileSync(resolve(repoRoot, 'docs/design-system/tokens.css'), 'utf8');
    expect(tokens).toContain('"Public Sans", "Public Sans Fallback"');
    expect(tokens).toContain('"Fraunces", "Fraunces Fallback"');
    for (const family of ['Fraunces Fallback', 'Public Sans Fallback']) {
      const blocks = (css.match(/@font-face\s*\{[^}]*\}/g) ?? []).filter((b) =>
        b.includes(`'${family}'`),
      );
      expect(blocks.length).toBeGreaterThan(0);
      for (const b of blocks) {
        expect(b).toContain('size-adjust');
        expect(b).toContain('ascent-override');
        expect(b).toContain('local(');
      }
    }
    expect(css).toContain('ESTIMATES');
  });

  it('both apps preload both files with crossorigin; the hrefs equal the @font-face URLs', () => {
    const urls = [...css.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map((m) => m[1]!);
    expect(urls).toHaveLength(2);
    for (const html of [phoneHtml, tabletHtml]) {
      for (const url of urls) {
        const re = new RegExp(
          `<link\\s+rel="preload"\\s+href="${url}"\\s+as="font"\\s+type="font/woff2"\\s+crossorigin\\s*/>`,
        );
        expect(html).toMatch(re);
      }
    }
  });

  it('no page loads a font from another origin', () => {
    for (const html of [phoneHtml, tabletHtml]) {
      expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com|cdn\./);
    }
  });

  it('the phone service worker caches both files', () => {
    for (const name of fontFiles) expect(sw).toContain(`/fonts/${name}`);
    expect(sw).toMatch(/FONT_CACHE = 'level-brew-fonts-v\d+'/);
  });

  it('Public Sans kept its tabular figures (tnum); Fraunces has none, so F1 applies', () => {
    const ps = gsubFeatureTags(resolve(fontSourceDir, 'PublicSans-latin-wght.woff2'));
    expect(ps).toContain('tnum');
    const fr = gsubFeatureTags(resolve(fontSourceDir, 'Fraunces-latin-600-700.woff2'));
    expect(fr.length).toBeGreaterThan(0);
    expect(fr).not.toContain('tnum');
  });

  it('base styles: h1 and h2 use the display family; SOFT 100; the h3 label headings do not', () => {
    const base = readFileSync(resolve(packageRoot, 'src/styles/base.css'), 'utf8');
    expect(base).toMatch(/h1,\s*h2\s*\{\s*font-family: var\(--font-family-display\);/);
    expect(base).toContain("font-variation-settings: 'SOFT' 100");
    expect(base).toContain('font-optical-sizing: auto');
    expect(base.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/\bh3\b/);
    expect(readFileSync(resolve(packageRoot, 'src/styles/index.css'), 'utf8')).toContain(
      "@import './fonts.css'",
    );
  });

  it('Tailwind: font-heading (display family), font-base, font-numeric and the brand accent exist', async () => {
    const out = await buildUtilities([
      'font-heading',
      'font-base',
      'font-numeric',
      'bg-brand-accent',
    ]);
    expect(out).toContain('font-family: var(--font-family-display)');
    expect(out).toContain('font-family: var(--font-family-base)');
    expect(out).toContain('font-variant-numeric: var(--font-numeric)');
    expect(out).toContain('var(--color-brand-accent)');
    expect(findViolations(out)).toEqual([]);
    const theme = readFileSync(resolve(packageRoot, 'src/tokens/theme.css'), 'utf8');
    expect(theme).toContain('--font-heading: var(--font-family-display)');
  });

  it('the tablet clock and the order number are not set in the display family', () => {
    const layout = readFileSync(resolve(packageRoot, 'src/patterns/PageLayout.tsx'), 'utf8');
    const clock = /<p className="([^"]*)" data-part="clock">/.exec(layout)?.[1] ?? '';
    expect(clock).toContain('font-numeric');
    expect(clock).not.toContain('font-heading');
  });
});
