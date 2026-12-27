/**
 * The site's mark is hydrogen's visible emission spectrum: the four Balmer
 * lines, placed at their true relative wavelengths. It replaced an "atom"
 * glyph of three elliptical orbits around a nucleus, which is the one picture
 * of an atom this curriculum spends its first track taking apart.
 *
 * Air wavelengths in nm (NIST ASD, hydrogen I). `x` is the line's position
 * across a 390 to 680 nm window, so the 656 nm line sits far right and the two
 * violet lines crowd the left, exactly as they do through a spectroscope.
 * `weight` is a drawing opacity, ordered the way the lines' real intensities
 * are (H-alpha brightest), not a measured ratio.
 *
 * The share card, the homepage spectrum band and the loading mark read these
 * numbers. The wordmark and the icons use opened-up spacing of their own
 * (components/layout/Wordmark.tsx).
 *
 * `color` and `width` are for the spectrum band only, the one place where a
 * color stands for a wavelength: the hue of the light, and a drawn width in
 * pixels that follows the intensity order.
 */
export type BalmerLine = {
  name: "H-alpha" | "H-beta" | "H-gamma" | "H-delta";
  nm: number;
  x: number;
  weight: number;
  color: string;
  width: number;
};

const WINDOW_NM = [390, 680] as const;

function line(name: BalmerLine["name"], nm: number, weight: number, color: string, width: number): BalmerLine {
  return { name, nm, x: (nm - WINDOW_NM[0]) / (WINDOW_NM[1] - WINDOW_NM[0]), weight, color, width };
}

export const BALMER_LINES: readonly BalmerLine[] = [
  line("H-delta", 410.173, 0.45, "#8b5cff", 2),
  line("H-gamma", 434.047, 0.6, "#5a6bff", 2.5),
  line("H-beta", 486.135, 1, "#22d3ee", 4),
  line("H-alpha", 656.279, 1, "#ff3b30", 6),
];
