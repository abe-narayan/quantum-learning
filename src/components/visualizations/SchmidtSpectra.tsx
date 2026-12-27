import { SchmidtSpectraPlot } from "@/components/visualizations/SchmidtSpectraPlot";

/**
 * Schmidt weights across the middle cut of ten qubits, computed at build time:
 * the ground state of the open transverse-field Ising chain
 * H = −Σ Z Z − 2 Σ X (gapped), and a random real state from a fixed seed.
 */
const N = 10;
const DIM = 1 << N;
const SIDE = 1 << (N / 2);

function normalize(v: Float64Array) {
  const length = Math.hypot(...v);
  return v.map((x) => x / length);
}

/* Power iteration on (shift − H). The gap is about 2, so 600 steps converge. */
function groundState() {
  const field = 2;
  const shift = field * N + N;
  let v = normalize(new Float64Array(DIM).fill(1));
  for (let step = 0; step < 600; step++) {
    const next = new Float64Array(DIM);
    for (let s = 0; s < DIM; s++) {
      let bonds = 0;
      for (let k = 0; k < N - 1; k++) bonds += ((s >> k) & 1) === ((s >> (k + 1)) & 1) ? 1 : -1;
      next[s] += (shift + bonds) * v[s];
      for (let k = 0; k < N; k++) next[s ^ (1 << k)] += field * v[s];
    }
    v = normalize(next);
  }
  return v;
}

/* A fixed seed, so every build draws the same state. */
function randomState() {
  let seed = 7;
  const uniform = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return normalize(
    Float64Array.from({ length: DIM }, () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())),
  );
}

/* The squared Schmidt values are the eigenvalues of M Mᵀ, where M is the state
   reshaped to 32 × 32. Cyclic Jacobi rotations diagonalize it. */
function schmidtWeights(state: Float64Array) {
  const g = Array.from({ length: SIDE }, (_, i) =>
    Array.from({ length: SIDE }, (_, j) => {
      let sum = 0;
      for (let k = 0; k < SIDE; k++) sum += state[i * SIDE + k] * state[j * SIDE + k];
      return sum;
    }),
  );
  for (let sweep = 0; sweep < 60; sweep++) {
    for (let p = 0; p < SIDE; p++) {
      for (let q = p + 1; q < SIDE; q++) {
        if (Math.abs(g[p][q]) < 1e-300) continue;
        const theta = (g[q][q] - g[p][p]) / (2 * g[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < SIDE; k++) {
          const a = g[p][k];
          const b = g[q][k];
          g[p][k] = c * a - s * b;
          g[q][k] = s * a + c * b;
        }
        for (let k = 0; k < SIDE; k++) {
          const a = g[k][p];
          const b = g[k][q];
          g[k][p] = c * a - s * b;
          g[k][q] = s * a + c * b;
        }
      }
    }
  }
  return g.map((row, i) => row[i]).sort((a, b) => b - a);
}

export function SchmidtSpectra() {
  return <SchmidtSpectraPlot gapped={schmidtWeights(groundState())} random={schmidtWeights(randomState())} />;
}
