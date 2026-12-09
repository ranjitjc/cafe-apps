/**
 * A tiny, dependency-free rasteriser for Lucide line icons and a PNG / ICO encoder, so the phone
 * app's icons (design system 0.4.0 patterns.md §19) can be generated from tokens by a script and
 * checked for drift without adding an image library.
 *
 * Supported SVG path commands: M m L l H h V v A a Z z (all Lucide `coffee` uses). Strokes are
 * drawn with round caps and joins (the union of round-ended segments) and analytic anti-aliasing
 * from the exact distance to the flattened path. Output is deterministic for a given input.
 */
import { deflateSync } from 'node:zlib';

export type Point = [number, number];
export type Polyline = Point[];

/* ------------------------------------------------------------------ path parsing */

function tokenize(d: string): (string | number)[] {
  const out: (string | number)[] = [];
  const re = /([MmLlHhVvAaZzCcSsQqTt])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) out.push(m[1] ?? Number(m[2]));
  return out;
}

/** Arc endpoint parameterisation to centre form (SVG 1.1 implementation notes F.6.5), flattened. */
function arcPoints(
  from: Point,
  rxIn: number,
  ryIn: number,
  phiDeg: number,
  largeArc: boolean,
  sweep: boolean,
  to: Point,
): Point[] {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx === 0 || ry === 0) return [to];
  const phi = (phiDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (from[0] - to[0]) / 2;
  const dy = (from[1] - to[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  let co = Math.sqrt(Math.max(0, num / den));
  if (largeArc === sweep) co = -co;
  const cx1 = (co * rx * y1) / ry;
  const cy1 = (-co * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (from[0] + to[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (from[1] + to[1]) / 2;
  const angle = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  else if (sweep && dt < 0) dt += 2 * Math.PI;
  const steps = Math.max(8, Math.ceil((Math.abs(dt) / (2 * Math.PI)) * 256));
  const pts: Point[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = t1 + (dt * i) / steps;
    const ex = rx * Math.cos(t);
    const ey = ry * Math.sin(t);
    pts.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
  }
  pts[pts.length - 1] = to;
  return pts;
}

export function parsePath(d: string): Polyline[] {
  const t = tokenize(d);
  const lines: Polyline[] = [];
  let cur: Point = [0, 0];
  let start: Point = [0, 0];
  let line: Polyline | null = null;
  let cmd = '';
  let i = 0;
  const num = () => {
    const v = t[i++];
    if (typeof v !== 'number') throw new Error(`Bad path data near token ${i} in "${d}"`);
    return v;
  };
  while (i < t.length) {
    if (typeof t[i] === 'string') cmd = t[i++] as string;
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const base = rel ? cur : ([0, 0] as Point);
    switch (C) {
      case 'M': {
        const p: Point = [base[0] + num(), base[1] + num()];
        line = [p];
        lines.push(line);
        cur = start = p;
        cmd = rel ? 'l' : 'L';
        break;
      }
      case 'L': {
        const p: Point = [base[0] + num(), base[1] + num()];
        line!.push(p);
        cur = p;
        break;
      }
      case 'H': {
        const p: Point = [(rel ? cur[0] : 0) + num(), cur[1]];
        line!.push(p);
        cur = p;
        break;
      }
      case 'V': {
        const p: Point = [cur[0], (rel ? cur[1] : 0) + num()];
        line!.push(p);
        cur = p;
        break;
      }
      case 'A': {
        const rx = num();
        const ry = num();
        const rot = num();
        const large = num() !== 0;
        const sw = num() !== 0;
        const p: Point = [base[0] + num(), base[1] + num()];
        line!.push(...arcPoints(cur, rx, ry, rot, large, sw, p));
        cur = p;
        break;
      }
      case 'Z':
        line!.push(start);
        cur = start;
        break;
      default:
        throw new Error(`Path command ${cmd} is not supported by the icon rasteriser`);
    }
  }
  return lines;
}

/* ------------------------------------------------------------------ rasterising */

export interface StrokeLayout {
  size: number;
  /** Pixels per glyph unit. */
  scale: number;
  /** Top-left of the glyph's 24-unit box, in pixels. */
  offset: number;
  strokeWidth: number;
}

/** Coverage (0..1) of the stroked paths for every pixel, row by row. */
export function strokeCoverage(paths: string[], l: StrokeLayout): Float64Array {
  const segs: number[][] = [];
  for (const d of paths)
    for (const pl of parsePath(d)) {
      if (pl.length === 1) segs.push([pl[0]![0], pl[0]![1], pl[0]![0], pl[0]![1]]);
      for (let k = 1; k < pl.length; k++)
        segs.push([pl[k - 1]![0], pl[k - 1]![1], pl[k]![0], pl[k]![1]]);
    }
  // Segments in pixel space with bounding boxes.
  const half = (l.strokeWidth / 2) * l.scale;
  const px = segs.map(([ax, ay, bx, by]) => {
    const a = [l.offset + ax! * l.scale, l.offset + ay! * l.scale];
    const b = [l.offset + bx! * l.scale, l.offset + by! * l.scale];
    return {
      ax: a[0]!,
      ay: a[1]!,
      bx: b[0]!,
      by: b[1]!,
      minX: Math.min(a[0]!, b[0]!) - half - 1,
      maxX: Math.max(a[0]!, b[0]!) + half + 1,
      minY: Math.min(a[1]!, b[1]!) - half - 1,
      maxY: Math.max(a[1]!, b[1]!) + half + 1,
    };
  });
  const out = new Float64Array(l.size * l.size);
  for (let y = 0; y < l.size; y++) {
    const cy = y + 0.5;
    const row = px.filter((s) => cy >= s.minY && cy <= s.maxY);
    if (!row.length) continue;
    for (let x = 0; x < l.size; x++) {
      const cx = x + 0.5;
      let best = Infinity;
      for (const s of row) {
        if (cx < s.minX || cx > s.maxX) continue;
        const vx = s.bx - s.ax;
        const vy = s.by - s.ay;
        const len2 = vx * vx + vy * vy;
        let t = len2 === 0 ? 0 : ((cx - s.ax) * vx + (cy - s.ay) * vy) / len2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = cx - (s.ax + t * vx);
        const dy = cy - (s.ay + t * vy);
        const dd = dx * dx + dy * dy;
        if (dd < best) best = dd;
      }
      if (best === Infinity) continue;
      const cov = half - Math.sqrt(best) + 0.5;
      out[y * l.size + x] = cov <= 0 ? 0 : cov >= 1 ? 1 : cov;
    }
  }
  return out;
}

export type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`Expected a #rrggbb colour, got "${hex}"`);
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Opaque RGB pixels: glyph colour over a full-bleed fill. */
export function opaquePixels(cov: Float64Array, size: number, fill: Rgb, glyph: Rgb): Buffer {
  const buf = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    const a = cov[i]!;
    for (let c = 0; c < 3; c++) buf[i * 3 + c] = Math.round(fill[c]! * (1 - a) + glyph[c]! * a);
  }
  return buf;
}

/** RGBA pixels: one colour, alpha = coverage, transparent elsewhere (Android badge). */
export function alphaPixels(cov: Float64Array, size: number, colour: Rgb): Buffer {
  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const a = Math.round(cov[i]! * 255);
    buf[i * 4] = colour[0];
    buf[i * 4 + 1] = colour[1];
    buf[i * 4 + 2] = colour[2];
    buf[i * 4 + 3] = a;
  }
  return buf;
}

/* ------------------------------------------------------------------ PNG and ICO */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** PNG, 8 bits per channel, colour type 2 (RGB) or 6 (RGBA), sRGB chunk, no filtering. */
export function encodePng(pixels: Buffer, size: number, channels: 3 | 4): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = channels === 4 ? 6 : 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const stride = size * channels;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++)
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('sRGB', Buffer.from([0])),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** ICO with one PNG-compressed image (supported by every current browser). */
export function encodeIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = size >= 256 ? 0 : size;
  entry[1] = size >= 256 ? 0 : size;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(6 + 16, 12);
  return Buffer.concat([header, entry, png]);
}
