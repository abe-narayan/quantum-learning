import type { RefObject } from "react";

/** How long an anchor may take to be drawn after its address is showing. */
const ANCHOR_WAIT_MS = 5000;

/**
 * Moves focus to where a followed result leads: its anchor, or the page's main
 * region. Without this the next Tab starts again from the top of the document.
 */
export function focusDestination(destinationRef: RefObject<string | null>) {
  const hash = destinationRef.current?.split("#")[1];
  destinationRef.current = null;
  const deadline = performance.now() + ANCHOR_WAIT_MS;

  const attempt = () => {
    const anchor = hash ? document.getElementById(hash) : null;
    // The path changes before a page's own content is in the document, or
    // visible. A hidden element does not take focus.
    if (hash && !anchor?.getClientRects().length && performance.now() < deadline) {
      requestAnimationFrame(attempt);
      return;
    }
    const target = anchor ?? document.getElementById("main-content");
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };
  attempt();
}
