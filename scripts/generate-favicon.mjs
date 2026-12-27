#!/usr/bin/env node
/**
 * Writes src/app/favicon.ico (16, 32 and 48px, as an ICO with PNG payloads,
 * which every current browser reads) and the web app manifest's icons,
 * public/icons/icon-192.png and icon-512.png: the wordmark's four lines on the
 * plate color.
 *
 * Run by hand after the mark or the plate tokens change; it is not part of the
 * build. Plain Node cannot import the TypeScript modules, so the colors
 * (`--plate`, `--plate-ink`) and the line table
 * (components/layout/Wordmark.tsx) are copied here.
 */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const PLATE = "#0c1730";
const PLATE_INK = "#e6ecf2";

/** [x, width] in a mark 30 wide and 24 high. */
const MARK = [
  [0, 2],
  [4.5, 2],
  [11, 2.5],
  [27, 3],
];

// The favicon sizes are set on whole pixels, or the thin lines blur.
const PIXELS = {
  16: { top: 2, height: 12, lines: [[2, 1], [4, 1], [7, 2], [12, 2]] },
  32: { top: 6, height: 20, lines: [[4, 2], [8, 2], [13, 2], [25, 3]] },
  48: { top: 9, height: 30, lines: [[6, 3], [11, 3], [19, 3], [38, 4]] },
};

function svg(size) {
  // The installed icons: the mark at 60% of the width, inside the area a
  // round or rounded mask leaves.
  const scale = (size * 0.6) / 30;
  const { top, height, lines } = PIXELS[size] ?? {
    top: (size - 24 * scale) / 2,
    height: 24 * scale,
    lines: MARK.map(([x, width]) => [size * 0.2 + x * scale, width * scale]),
  };
  const rects = lines
    .map(([x, width]) => `<rect x="${x}" y="${top}" width="${width}" height="${height}" fill="${PLATE_INK}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${PLATE}"/>${rects}</svg>`;
}

const render = (size) => sharp(Buffer.from(svg(size))).png().toBuffer();

const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map(render));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync(new URL("../src/app/favicon.ico", import.meta.url), Buffer.concat([header, ...dir, ...pngs]));
console.log(`favicon.ico written (${sizes.join(", ")}px, ${offset} bytes)`);

mkdirSync(new URL("../public/icons/", import.meta.url), { recursive: true });
for (const size of [192, 512]) {
  writeFileSync(new URL(`../public/icons/icon-${size}.png`, import.meta.url), await render(size));
}
