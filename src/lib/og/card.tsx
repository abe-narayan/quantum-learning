import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";
import { BALMER_LINES } from "@/lib/design/balmer";

/**
 * Everything Satori (`next/og`) draws: the site share card, every lesson's
 * share card and the app icon.
 *
 * Satori cannot read custom properties, so these are copies of the light theme
 * tokens in src/app/globals.css. When a token named here changes, change it
 * here by hand.
 */
export const OG_COLORS = {
  page: "#e2e8eb", // --page
  ink: "#13233f", // --ink
  ink2: "#465670", // --ink-2
  rule: "#b4c0c9", // --rule
  plateInk: "#e6ecf2", // --plate-ink
  depth0: "#0c1730", // --plate, the ground of the spectrum and the app icon
} as const;

/** The four hydrogen lines in the colors of their wavelengths, on the plate. */
export const LINE_COLOR: Record<string, string> = {
  "H-alpha": "#ff3b30",
  "H-beta": "#22d3ee",
  "H-gamma": "#5a6bff",
  "H-delta": "#8b5cff",
};

export const OG_SIZE = { width: 1200, height: 630 };

/** Barlow for `ImageResponse`. Satori takes TTF files, which next/font does not
 *  keep. Without them a card falls back to the renderer's own sans. */
export async function ogFonts() {
  const read = (file: string) => readFile(join(process.cwd(), "src/lib/og/fonts", file));
  return [
    { name: "Barlow", data: await read("Barlow-Regular.ttf"), weight: 400 as const },
    { name: "Barlow", data: await read("Barlow-Medium.ttf"), weight: 500 as const },
  ];
}

/** The site's mark, as `Wordmark` draws it in the nav. */
const MARK: [x: number, width: number][] = [
  [0, 2],
  [4.5, 2],
  [11, 2.5],
  [27, 3],
];

/** The band across the foot of the site's card: the four lines at their true
 *  relative wavelengths, each labelled in nm. */
function SpectrumBand() {
  return (
    <div style={{ display: "flex", position: "relative", width: "100%", height: 120, background: OG_COLORS.depth0 }}>
      {BALMER_LINES.map((l) => (
        <div
          key={l.name}
          style={{ display: "flex", position: "absolute", left: 80 + l.x * 960, top: 0, height: 120 }}
        >
          <div style={{ width: l.weight === 1 ? 6 : 4, height: 120, background: LINE_COLOR[l.name] }} />
          <div style={{ display: "flex", marginLeft: 8, marginTop: 14, fontSize: 20, color: OG_COLORS.plateInk }}>
            {`${Math.round(l.nm)} nm`}
          </div>
        </div>
      ))}
    </div>
  );
}

function Signature() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        margin: "0 80px",
        padding: "30px 0 44px",
        borderTop: `2px solid ${OG_COLORS.rule}`,
      }}
    >
      <div style={{ display: "flex", position: "relative", width: 38, height: 30, marginRight: 16 }}>
        {MARK.map(([x, width]) => (
          <div
            key={x}
            style={{ position: "absolute", left: x * 1.25, top: 0, width: width * 1.25, height: 30, background: OG_COLORS.ink }}
          />
        ))}
      </div>
      <div style={{ display: "flex", fontSize: 30 }}>StudyQuantum</div>
    </div>
  );
}

/**
 * A 1200x630 card. `kicker` is the small line above the title (the site name,
 * or a lesson's track and course), `title` the large line, `detail` one
 * sentence under it. Titles must be plain text: Satori cannot render KaTeX.
 * `spectrum` puts the homepage's band at the foot, in place of the mark.
 */
export function ShareCard({
  kicker,
  title,
  detail,
  spectrum = true,
}: {
  kicker: string;
  title: string;
  detail?: string;
  spectrum?: boolean;
}): ReactElement {
  const titleSize = title.length > 70 ? 58 : title.length > 40 ? 68 : 80;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: OG_COLORS.page,
        color: OG_COLORS.ink,
        fontFamily: "Barlow, sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", padding: "72px 80px 0" }}>
        <div style={{ display: "flex", fontSize: 28, color: OG_COLORS.ink2 }}>{kicker}</div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: titleSize,
            fontWeight: 500,
            lineHeight: 1.08,
            maxWidth: 1040,
            letterSpacing: -1.5,
            textWrap: "balance",
          }}
        >
          {title}
        </div>
        {detail ? (
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.4, color: OG_COLORS.ink2, maxWidth: 960, textWrap: "balance" }}>
            {detail}
          </div>
        ) : null}
      </div>
      {spectrum ? <SpectrumBand /> : <Signature />}
    </div>
  );
}
