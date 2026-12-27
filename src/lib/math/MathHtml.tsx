import { cn } from "@/lib/utils";

/**
 * Markup from `renderMath`, on the page. A display formula gets the box that
 * scrolls when it is too wide. The box starts as a tab stop, so the keyboard
 * reaches the hidden side even without scripts; `ScrollStops` then drops the
 * stop from boxes that do not scroll.
 *
 * No `aria-label` on either form: the MathML is what a screen reader reads.
 */
export function MathHtml({ html, display = false, className }: { html: string; display?: boolean; className?: string }) {
  return display ? (
    <div className={cn("eqx", className)} tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
