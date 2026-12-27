/**
 * Borrowed pictures outside the lesson figures, listed by hand for /credits.
 * otherPictures.test.ts looks through the pages and components for one that is
 * missing here.
 */
import type { Photo } from "./photos";

export type OtherPicture = Omit<Photo, "src" | "lessons"> & {
  /** The start of the file's path under public/, for a picture we serve. */
  file?: string;
  usedOn: { href: string; label: string };
};

export const OTHER_PICTURES: OtherPicture[] = [
  {
    title: "Alain Aspect experiment 1981 diagram",
    credit: "Neolexx, via Wikimedia Commons",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Alain_Aspect_experiment_1981_diagram.svg",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    changes: "redrawn",
    usedOn: {
      href: "/lessons/quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
      label: "Bell States and Entanglement",
    },
  },
];
