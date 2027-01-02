/**
 * The chance that one unstable atom has not decayed after a time, both in the
 * same unit. Also right for a speck of many atoms, if `halfLife` is the time
 * after which "no decay at all" has chance 1/2.
 */
export function survivalChance(time: number, halfLife: number): number {
  return 0.5 ** (time / halfLife);
}
