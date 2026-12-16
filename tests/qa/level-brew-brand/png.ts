import { inflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../lib/checks';

// Small PNG and ICO decoders for the PWA asset checks (no dependencies): 8-bit RGB and RGBA, no
// interlacing, which is what the app's own encoder writes. Anything else throws, so a change of
// format is noticed rather than misread.

export interface Png {
  w: number;
  h: number;
  colorType: number;
  bitDepth: number;
  chunks: string[];
  hasAlphaChannel: boolean;
  px: (x: number, y: number) => [number, number, number, number];
}

export function decodePng(buf: Buffer): Png {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('not a PNG file');
  let pos = 8;
  let w = 0, h = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat: Buffer[] = [];
  const chunks: string[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    chunks.push(type);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      bitDepth = data[8]!;
      colorType = data[9]!;
      interlace = data[12]!;
    } else if (type === 'IDAT') idat.push(data);
    pos += 12 + len;
    if (type === 'IEND') break;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6) || interlace !== 0) {
    throw new Error(`unsupported PNG (bit depth ${bitDepth}, colour type ${colorType}, interlace ${interlace})`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)]!;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp]! : 0;
      const b = y > 0 ? out[(y - 1) * stride + x]! : 0;
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp]! : 0;
      const v = raw[y * (stride + 1) + 1 + x]!;
      let r: number;
      switch (ft) {
        case 0: r = v; break;
        case 1: r = v + a; break;
        case 2: r = v + b; break;
        case 3: r = v + ((a + b) >> 1); break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
          break;
        }
        default: throw new Error(`bad PNG filter ${ft}`);
      }
      out[y * stride + x] = r & 255;
    }
  }
  return {
    w, h, colorType, bitDepth, chunks,
    hasAlphaChannel: colorType === 6,
    px: (x, y) => {
      const i = y * stride + x * bpp;
      return [out[i]!, out[i + 1]!, out[i + 2]!, bpp === 4 ? out[i + 3]! : 255];
    },
  };
}

export interface IcoEntry { w: number; h: number; bytes: Buffer; isPng: boolean }

export function readIco(buf: Buffer): IcoEntry[] {
  if (buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) throw new Error('not an ICO file');
  const n = buf.readUInt16LE(4);
  const entries: IcoEntry[] = [];
  for (let i = 0; i < n; i++) {
    const o = 6 + i * 16;
    const w = buf[o]! || 256;
    const h = buf[o + 1]! || 256;
    const size = buf.readUInt32LE(o + 8);
    const off = buf.readUInt32LE(o + 12);
    const bytes = buf.subarray(off, off + size);
    entries.push({ w, h, bytes, isPng: bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' });
  }
  return entries;
}

export const hex2 = (p: number[]) => '#' + p.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();

/** Resolve the role tokens of docs/design-system/tokens.css (the first :root block) to hex values. */
export function tokenValues(): Record<string, string> {
  const css = readFileSync(join(repoRoot, 'docs', 'design-system', 'tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const raw: Record<string, string> = {};
  for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) if (!(m[1]! in raw)) raw[m[1]!] = m[2]!.trim();
  const resolve = (v: string, depth = 0): string => {
    const m = v.match(/^var\((--[a-z0-9-]+)\)$/);
    return m && depth < 6 && raw[m[1]!] ? resolve(raw[m[1]!]!, depth + 1) : v;
  };
  const out: Record<string, string> = {};
  for (const k of Object.keys(raw)) out[k] = resolve(raw[k]!).toUpperCase();
  return out;
}
