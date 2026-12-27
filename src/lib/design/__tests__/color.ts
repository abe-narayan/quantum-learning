/** Color math shared by the two contrast suites. */

export type Rgb = [number, number, number];
/** Straight (non-premultiplied) RGBA, channels 0 to 1. */
export type Rgba = [number, number, number, number];

/** `#rgb` or `#rrggbb` to gamma-encoded sRGB, channels 0 to 1. */
export function hexToRgb(hex: string): Rgb {
  const value = hex.trim().replace("#", "");
  const full = value.length === 3 ? [...value].map((ch) => ch + ch).join("") : value;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`not a hex color: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb;
}

/**
 * Source-over compositing of a translucent color onto an opaque ground, in
 * gamma-encoded sRGB because that is how a browser blends `background-color`
 * alpha. Blending in linear light would give numbers no reader sees.
 */
export function srcOver([r, g, b, a]: Rgba, bg: Rgb): Rgb {
  return [r * a + bg[0] * (1 - a), g * a + bg[1] * (1 - a), b * a + bg[2] * (1 - a)];
}

/** WCAG 2.x relative luminance. */
function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two opaque colors. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
