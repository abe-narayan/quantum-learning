/** Radius of a spot that holds the whole beam, on a 210 by 140 screen. */
const RADIUS = 27;

/**
 * The screen behind a Stern-Gerlach magnet, as a picture for a prediction:
 * atoms that went up land above, atoms that went down land below. Each spot's
 * area is its share of the beam. It fills the frame PredictBeforeReveal draws.
 */
export function ScreenSpots({ up, down }: { up: number; down: number }) {
  return (
    <svg viewBox="0 0 210 140">
      <rect width="210" height="140" fill="var(--fig-apparatus)" />
      <g stroke="var(--fig-edge)" strokeWidth="1.75">
        <circle cx="105" cy="38" r={RADIUS * Math.sqrt(up)} fill="var(--fig-zero)" />
        <circle cx="105" cy="102" r={RADIUS * Math.sqrt(down)} fill="var(--fig-one)" />
      </g>
    </svg>
  );
}
