import { ImageResponse } from "next/og";
import { LESSON_COUNT, PROBLEM_COUNT, SIMULATOR_COUNT } from "@/lib/structuredData";
import { OG_SIZE, ShareCard, ogFonts } from "@/lib/og/card";

// Site-wide default Open Graph / Twitter image, the fallback for every page
// that does not set its own (lessons do: see src/app/og/lessons). Drawing and
// colours live in src/lib/og/card.tsx, the one module that holds resolved
// copies of the dark tokens for Satori.
//
// Every figure on this card is derived. It used to read "219 lessons, 14
// simulators" as typed text, in a file nothing renders in a browser and nobody
// rereads, which is the worst possible home for a hand-kept number.
const FIGURES = `${LESSON_COUNT} lessons, ${SIMULATOR_COUNT} simulators and ${PROBLEM_COUNT} problems with worked solutions. Free, no account needed.`;

export const alt = `StudyQuantum: quantum mechanics and quantum computing, from school algebra to research. ${FIGURES}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <ShareCard
        kicker="StudyQuantum"
        title="Quantum mechanics and quantum computing, from school algebra to research"
        detail={FIGURES}
      />
    ),
    { ...size, fonts: await ogFonts() }
  );
}
