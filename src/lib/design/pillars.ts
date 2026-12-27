import type { Pillar } from "@/lib/content/types";

/**
 * Where each track lives and what it is called where space is short. Tracks
 * have a name and no color (docs/DESIGN_SYSTEM.md section 1).
 */
export type PillarVisual = {
  /** Landing route for the track. */
  route: string;
  /** Short name for breadcrumbs, filters and the navigation. */
  short: string;
};

export const PILLAR_VISUALS: Record<Pillar, PillarVisual> = {
  "quantum-mechanics": { route: "/mechanics", short: "Mechanics" },
  "quantum-computing": { route: "/computing", short: "Computing" },
  "quantum-hardware": { route: "/hardware", short: "Hardware" },
  "quantum-software": { route: "/software", short: "Software" },
  "quantum-mastery": { route: "/mastery", short: "Mastery" },
  apex: { route: "/apex", short: "Apex" },
};

/** Ordered walk through the curriculum, foundational to terminal. */
export const PILLAR_ORDER: Pillar[] = [
  "quantum-mechanics",
  "quantum-computing",
  "quantum-hardware",
  "quantum-software",
  "quantum-mastery",
  "apex",
];

export function pillarVisual(pillar: Pillar): PillarVisual {
  return PILLAR_VISUALS[pillar];
}
