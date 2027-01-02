import type { CurrentQuantumEntryMeta } from "./types";

/**
 * Slug, date, title, category and lesson of every Current Quantum entry. This
 * is the only half a client component may import: the search index reads it,
 * and `data.ts` (the prose and sources) stays on the server.
 * `clientBoundary.test.ts` enforces both the split and a size budget.
 *
 * To add an entry, append it here and give it a body in `data.ts`; a missing
 * body is a compile error. `as const` makes the slugs a literal union.
 */
export const CURRENT_QUANTUM_META = [
  {
    slug: "shors-algorithm-1994",
    date: "1994-11",
    title: "Shor’s algorithm shows that a quantum computer could break RSA",
    category: "algorithms",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding",
  },
  {
    slug: "first-quantum-teleportation-1997",
    date: "1997-12-11",
    title: "Innsbruck teleports the state of a photon",
    category: "historical experiment",
    relatedLessonSlug: "quantum-computing/quantum-gates-and-circuits/quantum-teleportation",
  },
  {
    slug: "ibm-nmr-factors-15-2001",
    date: "2001-12-20",
    title: "An NMR quantum computer factors 15 with Shor’s algorithm",
    category: "hardware milestone",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/worked-example-factoring-15",
  },
  {
    slug: "micius-satellite-entanglement-2017",
    date: "2017-06-15",
    title: "The Micius satellite sends entangled photons to stations 1,200 km apart",
    category: "quantum networking",
    relatedLessonSlug: "quantum-computing/entanglement-and-measurement/the-chsh-inequality",
  },
  {
    slug: "google-sycamore-quantum-supremacy-2019",
    date: "2019-10-23",
    title: "Google’s Sycamore chip claims “quantum supremacy”",
    category: "hardware milestone",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
  },
  {
    slug: "nobel-prize-2022-bell-tests",
    date: "2022-10-04",
    title: "Nobel Prize in Physics for Bell inequality experiments",
    category: "historical experiment",
    relatedLessonSlug: "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
  },
  {
    slug: "nobel-prize-2025-circuit-tunneling",
    date: "2025-10-07",
    title: "Nobel Prize in Physics for quantum tunneling in an electric circuit",
    category: "historical experiment",
    relatedLessonSlug: "quantum-hardware/physical-qubit-platforms/superconducting-qubits",
  },
  {
    slug: "ibm-quantum-utility-2023",
    date: "2023-06-14",
    title: "IBM reports “quantum utility” with error mitigation on 127 qubits",
    category: "algorithms",
    relatedLessonSlug: "quantum-software/compilation-and-hybrid-algorithms/quantum-error-mitigation",
  },
  {
    slug: "ligo-squeezed-light-quantum-sensing-2023",
    date: "2023-10-30",
    title: "LIGO lowers its quantum noise with squeezed light",
    category: "sensing",
    relatedLessonSlug: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/coherent-and-squeezed-states",
  },
  {
    slug: "harvard-quera-logical-qubits-2023",
    date: "2023-12-06",
    title: "A neutral-atom processor runs circuits on 48 logical qubits",
    category: "error correction",
    relatedLessonSlug: "quantum-hardware/physical-qubit-platforms/neutral-atoms",
  },
  {
    slug: "nist-post-quantum-cryptography-standards-2024",
    date: "2024-08-13",
    title: "NIST publishes its first post-quantum cryptography standards",
    category: "cryptography",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding",
  },
  {
    slug: "google-willow-below-threshold-2024",
    date: "2024-12-09",
    title: "Google’s Willow chip corrects errors below threshold",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction",
  },
  {
    slug: "northwestern-teleportation-over-internet-fiber-2024",
    date: "2024-12-20",
    title: "A state teleported over a fiber that also carried a 400\u00a0Gbps data signal",
    category: "quantum networking",
    relatedLessonSlug: "quantum-hardware/physical-qubit-platforms/photonic-qubits",
  },
  {
    slug: "ibm-nighthawk-loon-2025",
    date: "2025-11-12",
    title: "IBM announces its Nighthawk and Loon processors",
    category: "hardware milestone",
    relatedLessonSlug: "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance",
  },
  {
    slug: "ionq-record-two-qubit-fidelity-2025",
    date: "2025-10-21",
    title: "IonQ reports a 99.99% two-qubit gate in trapped ions",
    category: "hardware milestone",
    relatedLessonSlug: "quantum-hardware/physical-qubit-platforms/trapped-ions",
  },
  {
    slug: "bell-1964-epr-paradox-inequality",
    date: "1964-11",
    title: "John Bell finds an inequality that experiments can test",
    category: "historical experiment",
    relatedLessonSlug: "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
  },
  {
    slug: "feynman-simulating-physics-with-computers-1981",
    date: "1981-05",
    title: "Feynman proposes simulating quantum physics with quantum systems",
    category: "historical experiment",
    relatedLessonSlug: "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
  },
  {
    slug: "ibm-vqe-beh2-kandala-2017",
    date: "2017-09-14",
    title: "IBM estimates molecular ground-state energies with VQE",
    category: "algorithms",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example",
  },
  {
    slug: "google-hartree-fock-chemistry-2020",
    date: "2020-08-28",
    title: "Google models a chemical reaction on a superconducting processor",
    category: "algorithms",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits",
  },
  {
    slug: "china-integrated-quantum-communication-network-2021",
    date: "2021-01-06",
    title: "China joins fiber and satellite links into a 4,600 km quantum key network",
    category: "quantum networking",
    relatedLessonSlug: "quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution",
  },
  {
    slug: "army-rydberg-spectrum-analyzer-2021",
    date: "2021-01-27",
    title: "A Rydberg-atom receiver covers 0 to 20 GHz",
    category: "sensing",
    relatedLessonSlug: "quantum-hardware/physical-qubit-platforms/neutral-atoms",
  },
  {
    slug: "ustc-62-qubit-quantum-walk-2021",
    date: "2021-05-06",
    title: "Quantum walks on a 62-qubit processor",
    category: "algorithms",
    relatedLessonSlug: "quantum-mastery/advanced-algorithms-and-complexity/quantum-walks",
  },
  {
    slug: "harvard-telecom-quantum-memory-network-2024",
    date: "2024-05-15",
    title: "Two diamond quantum memories entangled over telecom fiber",
    category: "quantum networking",
    relatedLessonSlug: "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
  },
  {
    slug: "tokyo-tech-diamond-magnetometer-meg-2024",
    date: "2024-06-05",
    title: "A diamond magnetometer reaches 9.4\u00a0pT per root hertz",
    category: "sensing",
    relatedLessonSlug: "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
  },
  {
    slug: "quantinuum-microsoft-reliable-logical-qubits-2024",
    date: "2024-04-03",
    title: "Microsoft and Quantinuum report logical errors up to 800× below physical",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
  },
  {
    slug: "aws-ocelot-cat-qubits-2025",
    date: "2025-02-27",
    title: "AWS announces Ocelot, a chip built on cat qubits",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different",
  },
  {
    slug: "oxford-distributed-quantum-computing-2025",
    date: "2025-02-05",
    title: "Oxford teleports a logic gate between two processors",
    category: "quantum networking",
    relatedLessonSlug: "quantum-computing/quantum-gates-and-circuits/quantum-teleportation",
  },
  {
    slug: "quantinuum-certified-randomness-2025",
    date: "2025-03-26",
    title: "A trapped-ion processor produces certified random bits",
    category: "cryptography",
    relatedLessonSlug: "quantum-software/simulating-quantum-systems/computational-cost-and-scaling",
  },
  {
    slug: "harvard-quera-96-logical-qubits-2025",
    date: "2025-11-10",
    title: "A neutral-atom processor runs up to 96 logical qubits",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
  },
  {
    slug: "dwave-onchip-cryogenic-control-2026",
    date: "2026-01-06",
    title: "D-Wave puts control electronics next to gate-model qubits",
    category: "hardware milestone",
    relatedLessonSlug: "quantum-hardware/control-and-readout/control-electronics",
  },
  {
    slug: "quantinuum-helios-iceberg-logical-qubits-2026",
    date: "2026-02-25",
    title: "Quantinuum computes with up to 94 logical qubits on 98 physical",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
  },
  {
    slug: "microsoft-quantinuum-carbon-tesseract-nature-2026",
    date: "2026-06-10",
    title: "Microsoft and Quantinuum publish their logical error rates in Nature",
    category: "error correction",
    relatedLessonSlug: "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map",
  },
  {
    slug: "google-rl-control-error-correction-2026",
    date: "2026-07-08",
    title: "Google keeps error correction calibrated with reinforcement learning",
    category: "error correction",
    relatedLessonSlug: "quantum-hardware/control-and-readout/calibration",
  },
  {
    slug: "ibm-quantum-advantage-claims-2026",
    date: "2026-07-30",
    title: "IBM and partners claim quantum advantage in three experiments",
    category: "algorithms",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
  },
  {
    slug: "ustc-420-km-memory-entanglement-2026",
    date: "2026-08-11",
    title: "Two quantum memories entangled through 420 km of fiber",
    category: "quantum networking",
    relatedLessonSlug: "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
  },
  {
    slug: "thorium-229-nuclear-clock-2026",
    date: "2026-10-07",
    title: "A laser locked to a thorium nucleus makes a nuclear clock",
    category: "sensing",
    relatedLessonSlug: "quantum-mechanics/approximation-methods/time-dependent-perturbation-theory",
  },
  {
    slug: "cat-qubit-rsa-2048-estimate-2026",
    date: "2026-10-27",
    title: "RSA-2048 estimated at 23,000 to 45,000 cat qubits",
    category: "cryptography",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding",
  },
  {
    slug: "google-magic-square-contextuality-2026",
    date: "2026-11-19",
    title: "Google wins the magic square game beyond the classical limit",
    category: "algorithms",
    relatedLessonSlug: "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
  },
  {
    slug: "us-post-quantum-priority-algorithms-2026",
    date: "2026-12-30",
    title: "US agencies name the cryptography to replace first after AI findings",
    category: "cryptography",
    relatedLessonSlug: "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding",
  },
] as const satisfies readonly CurrentQuantumEntryMeta[];

/** Literal union of every real entry slug, derived from the array above. */
export type CurrentQuantumSlug = (typeof CURRENT_QUANTUM_META)[number]["slug"];

/**
 * Every entry's meta, newest first.
 *
 * This is the one place the collection's public ordering is decided,
 * mirroring how `getAllProblemMeta()` / `getAllLessonsMeta()` each own their
 * catalog's ordering rather than leaving it to call sites. `registry.ts`'s
 * full-entry twin is built on top of this, so the two can never disagree.
 */
export function getAllCurrentQuantumMeta(): CurrentQuantumEntryMeta[] {
  return [...CURRENT_QUANTUM_META].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
