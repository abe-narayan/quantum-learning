import { ImageResponse } from "next/og";
import { WORDMARK_LINES } from "@/components/layout/Wordmark";
import { OG_COLORS } from "@/lib/og/card";

// iOS home-screen icon: the wordmark's four lines in light ink on the plate
// color, the same drawing as scripts/generate-favicon.mjs. iOS rounds the
// corners and does not follow the device's color scheme, so there is one.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The mark is 30 wide and 24 high; 3.6 makes it 108 by 86, centered.
const SCALE = 3.6;

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: OG_COLORS.depth0 }}>
        {WORDMARK_LINES.map(([x, width]) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: 36 + x * SCALE,
              top: 47,
              width: width * SCALE,
              height: 86,
              background: OG_COLORS.plateInk,
            }}
          />
        ))}
      </div>
    ),
    { ...size }
  );
}
