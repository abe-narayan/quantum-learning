/**
 * What the visit counts say besides which pages were opened. /privacy lists
 * these: change its list ("How we count visits") with this one. A count holds
 * its name and the page's address, never an answer, a name or an email address.
 */
export type VisitCount =
  | "Stayed 10 seconds"
  | "Stayed 1 minute"
  | "Stayed 5 minutes"
  | "Scrolled past the first screen"
  | "Reached the end of a lesson"
  | "Made a guess"
  | "Used a simulator"
  | "Checked an answer"
  | "Opened a hint"
  | "Opened a solution"
  | "Finished a lesson"
  | "Came back to study"
  | "Was offered an account"
  | "Said no to an account"
  | "Chose email"
  | "Chose Google"
  | "Chose GitHub"
  | "Sign-in failed"
  | "Made an account"
  | "Saw an error page";

/** Seconds a page has to be in view, and the count for it. */
export const STAYS: ReadonlyArray<readonly [number, VisitCount]> = [
  [10, "Stayed 10 seconds"],
  [60, "Stayed 1 minute"],
  [300, "Stayed 5 minutes"],
];

declare global {
  interface Window {
    /** public/umami.js. Sends nothing with Do Not Track, or when counting is turned off on /privacy. */
    umami?: { track: (name: string) => void };
  }
}

export function countVisit(name: VisitCount): void {
  if (window.umami) window.umami.track(name);
  // React can be ready before the counting script is.
  else if (document.readyState !== "complete") {
    window.addEventListener("load", () => window.umami?.track(name), { once: true });
  }
}
