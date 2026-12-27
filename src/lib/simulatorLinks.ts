/**
 * Simulator addresses. Pure and dependency-free, so client components can use
 * it without pulling in the registry (`./simulators.ts`) and its loaders.
 */

/** Query keys and values for one simulator. `null` removes the key. */
export type SimulatorState = Record<string, string | null>;

export function simulatorPath(id: string): string {
  return `/simulators/${id}`;
}

/**
 * The address that opens simulator `id` in `state`. It always names the
 * simulator's own page, so a link copied from a lesson or the homepage works.
 *
 * On that page the other query keys are kept: the syndrome page holds two
 * instruments, each writing its own key. Anywhere else they are dropped.
 */
export function simulatorShareUrl(
  id: string,
  state: SimulatorState,
  location: { origin: string; pathname: string; search: string }
): string {
  const path = simulatorPath(id);
  const params = new URLSearchParams(location.pathname === path ? location.search : "");
  for (const [key, value] of Object.entries(state)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return `${location.origin}${path}${query ? `?${query}` : ""}`;
}

/**
 * Puts `state` in the address bar, on the simulator's own page only. A lesson
 * or the homepage that embeds a simulator keeps the address it has.
 */
export function syncSimulatorUrl(
  id: string,
  state: SimulatorState,
  target: {
    location: { origin: string; pathname: string; search: string };
    history: { replaceState(data: unknown, unused: string, url: string): void };
  }
): void {
  if (target.location.pathname !== simulatorPath(id)) return;
  target.history.replaceState(null, "", simulatorShareUrl(id, state, target.location));
}

/** Query keys the simulators wrote when they all shared `/simulators`. */
const LEGACY_KEYS: ReadonlyArray<readonly [RegExp, string]> = [
  [/^(theta|phi)$/, "bloch-sphere"],
  [/^cs_/, "compare-states-explorer"],
  [/^amp_/, "complex-amplitude-explorer"],
  [/^dm_/, "density-matrix-explorer"],
  [/^rabi_/, "rabi-explorer"],
  [/^noise_/, "noise-explorer"],
  [/^wave_/, "wavefunction-explorer"],
  [/^grover_/, "grover-explorer"],
  [/^syn_/, "syndrome-explorer"],
];

/**
 * Where an old `/simulators#id` or `/simulators?params` link should go now, or
 * null to stay on the index. The fragment wins. Without one, the last key
 * decides: the old page appended each simulator's keys as it was touched.
 */
export function legacySimulatorTarget(search: string, hash: string, ids: readonly string[]): string | null {
  const anchor = hash.replace(/^#/, "");
  if (ids.includes(anchor)) return `${simulatorPath(anchor)}${search}`;
  if (anchor) return null;

  const keys = [...new URLSearchParams(search).keys()].reverse();
  for (const key of keys) {
    const match = LEGACY_KEYS.find(([pattern]) => pattern.test(key));
    if (match) return `${simulatorPath(match[1])}${search}`;
  }
  return null;
}
