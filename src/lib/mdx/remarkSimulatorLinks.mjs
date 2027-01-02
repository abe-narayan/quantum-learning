/**
 * Puts one quiet text link under each simulator a lesson embeds, to the
 * simulator's own page. A lesson that already links to that page gets none.
 *
 * Loaded by absolute path from next.config.ts, and by vitest.config.mts.
 */

/** The component a lesson imports, its page and the name the registry gives it.
 *  `remarkSimulatorLinks.test.ts` holds this to `SIMULATORS` and the loaders. */
export const EMBEDS = {
  LazyBlochSphereExplorer: ["bloch-sphere", "Bloch sphere"],
  LazyComplexAmplitudeExplorer: ["complex-amplitude-explorer", "Amplitudes"],
  LazyCompareStatesExplorer: ["compare-states-explorer", "Three views"],
  LazyTwoQubitExplorer: ["two-qubit-explorer", "Two-qubit states"],
  LazyCircuitBuilder: ["circuit-builder", "Circuit builder"],
  LazyCHSHBellTestExplorer: ["chsh-bell-test", "Bell test"],
  LazyWavefunctionExplorer: ["wavefunction-explorer", "Wavefunction"],
  LazyHydrogenOrbitalExplorer: ["hydrogen-orbital-explorer", "Hydrogen orbitals"],
  LazyRabiExplorer: ["rabi-explorer", "Rabi oscillations"],
  LazyGroverExplorer: ["grover-explorer", "Grover search"],
  LazyPeriodFindingExplorer: ["period-finding-explorer", "Period finding"],
  LazyQAOAExplorer: ["qaoa-explorer", "Max-Cut"],
  LazyDensityMatrixExplorer: ["density-matrix-explorer", "Mixed states"],
  LazyNoiseExplorer: ["noise-explorer", "Decoherence"],
  LazySyndromeExplorer: ["syndrome-explorer", "Error syndromes"],
};

/** The setup a lesson opens a simulator on, as the query its own page reads.
 *  Without it the page starts somewhere else than the figure above the link. */
const SETUP = {
  // Embedded with no preset it opens on the free packet; its page, on the barrier.
  LazyWavefunctionExplorer: (props) =>
    `?wave_preset=${props.initialPresetId ?? "free-gaussian"}${"showMeanSpreadOverlay" in props ? "&wave_spread=1" : ""}`,
  LazySyndromeExplorer: (props) => (props.mode === "phase-flip" ? "?syn_pf=none" : ""),
  // `?tq=` is the four amplitudes as re,im pairs. With no `start` both open on the same state.
  LazyTwoQubitExplorer: (props) =>
    ({ zero: "?tq=1,0,0,0,0,0,0,0", bell: "?tq=0.707107,0,0,0,0,0,0.707107,0" })[props.start] ?? "",
  LazyComplexAmplitudeExplorer: (props) =>
    props.twoAmplitudeVariant ? `?amp_variant=${props.twoAmplitudeVariant}` : "",
};

function pageLink(url, name) {
  return {
    type: "mdxJsxFlowElement",
    name: "p",
    attributes: [{ type: "mdxJsxAttribute", name: "className", value: "small mt-2 print:hidden" }],
    children: [
      {
        type: "link",
        url,
        // The padding makes a 44 px target without moving the line.
        data: { hProperties: { className: ["underline", "py-3"] } },
        children: [{ type: "text", value: `Open the ${name} simulator on its own page` }],
      },
    ],
  };
}

/** The addresses the lesson's own links go to, without query or fragment. */
function linked(node, found = new Set()) {
  if (node.type === "link") found.add(node.url.split(/[?#]/)[0]);
  for (const child of node.children ?? []) linked(child, found);
  return found;
}

function visit(node, already) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    visit(child, already);
    if (child.type !== "mdxJsxFlowElement" || !Object.hasOwn(EMBEDS, child.name)) return [child];
    const [id, name] = EMBEDS[child.name];
    const url = `/simulators/${id}`;
    if (already.has(url)) return [child];
    const props = Object.fromEntries((child.attributes ?? []).map((a) => [a.name, a.value]));
    return [child, pageLink(url + (SETUP[child.name]?.(props) ?? ""), name)];
  });
}

export default function remarkSimulatorLinks() {
  return (tree) => visit(tree, linked(tree));
}
