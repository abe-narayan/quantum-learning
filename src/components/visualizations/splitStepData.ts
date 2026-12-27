/*
 * Measured with SplitOperatorEvolver and checked against it by
 * __tests__/splitStepData.test.ts.
 *
 * STEP_ERRORS: a Gaussian of width 1/√2 released at x = −2 in V = x²/2 and
 * run to T = 2 on createGrid(256, 0.08). Each error is the distance to a
 * symmetric-split run with dt = 0.0005, over all overall phases.
 */
export const STEP_ERRORS = [
  { dt: 0.2, naive: 0.14513, symmetric: 0.0099893 },
  { dt: 0.1, naive: 0.072264, symmetric: 0.0024911 },
  { dt: 0.05, naive: 0.036042, symmetric: 0.00062233 },
  { dt: 0.025, naive: 0.017997, symmetric: 0.00015551 },
  { dt: 0.0125, naive: 0.0089922, symmetric: 0.000038833 },
] as const;

/*
 * The ground state of the width-10 well on createGrid(512, 0.03), stepped with
 * dt = 0.0002. ⟨H⟩/E₁ every 200 steps (t = 0.04) with a wall of height 1e6.
 * With a wall of 200 the same ratio is 0.998 throughout, and the norm is 1 in
 * both runs.
 */
export const TALL_WALL_ENERGY = [
  1, 15, 42, 85, 139, 212, 290, 373, 459, 547, 627, 697, 757, 807, 836, 850, 846, 827, 788, 735, 672, 598, 514, 428,
  345, 264, 187, 122, 72, 33, 9, 7, 22, 48, 91, 150, 219, 293, 373, 458, 538, 608, 675, 731, 772, 795, 807, 800, 777,
  736, 686, 621, 547, 467, 388, 308, 231, 161, 106, 59, 26, 10, 12, 25, 55, 101, 159, 221, 294, 372, 450, 520, 590,
  653, 703, 737, 760, 770, 760, 735, 698, 650, 588, 517, 445, 368, 291, 217, 154, 99, 54, 25, 11, 12, 26, 59, 106,
  162, 227, 304, 383, 461, 537, 613, 673, 724, 762, 791, 796, 787, 763, 728, 674, 611, 540, 466, 383, 304, 230, 164,
  103, 57, 26, 10, 7, 24, 57, 102, 159, 231, 309,
] as const;
