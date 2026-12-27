import { isValidElement, type ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { StateDot } from "@/components/figure/marks";
import { cn } from "@/lib/utils";

export type MeasurementTreeNode = {
  /** Words. Write a variable as `<var>`. */
  label: ReactNode;
  /** Draws the half disc of outcome 0 or 1 before the label. */
  outcome?: 0 | 1;
  /** 0 to 1, written on the branch that leads here. */
  probability?: number;
  /** Draws the branch that leads here heavy. */
  highlight?: boolean;
  children?: MeasurementTreeNode[];
};

function textLength(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number") return String(node).length;
  if (Array.isArray(node)) return node.reduce<number>((sum, child) => sum + textLength(child), 0);
  return isValidElement<{ children?: ReactNode }>(node) ? textLength(node.props.children) : 0;
}

/* The longest label at each depth, in characters, so each column lines up. */
function columnWidths(node: MeasurementTreeNode, depth = 0, widths: number[] = []) {
  const length = textLength(node.label) + (node.outcome === undefined ? 0 : 3);
  widths[depth] = Math.max(widths[depth] ?? 0, length);
  node.children?.forEach((child) => columnWidths(child, depth + 1, widths));
  return widths;
}

/*
 * Two layouts of one nested list. Under 45rem it is an outline: each branch is
 * a line down the left with a stub to its node. From 45rem it reads left to
 * right: `before` is the bar that joins siblings, and the probability sits on
 * the stub between the bar and the node.
 */
const BRANCH = [
  "relative pl-6 @min-[45rem]:flex @min-[45rem]:items-center @min-[45rem]:pl-0",
  "before:absolute before:top-0 before:left-0 before:h-full before:w-px before:bg-fig-ink last:before:h-[1.1rem]",
  "after:absolute after:top-[1.1rem] after:left-0 after:w-4 after:bg-fig-ink @min-[45rem]:after:hidden",
  "@min-[45rem]:before:h-auto @min-[45rem]:before:bottom-0 @min-[45rem]:first:before:top-1/2 @min-[45rem]:last:before:h-auto @min-[45rem]:last:before:bottom-1/2 @min-[45rem]:only:before:hidden",
].join(" ");

function Node({ node, depth, widths }: { node: MeasurementTreeNode; depth: number; widths: number[] }) {
  const children = node.children ?? [];
  const probability = node.probability;
  const heavy = node.highlight === true;
  const root = depth === 0;

  return (
    <li className={root ? "@min-[45rem]:flex @min-[45rem]:items-center" : cn(BRANCH, heavy ? "after:h-[3px]" : "after:h-px")}>
      <div className="flex min-h-9 items-center gap-2 py-1 @min-[45rem]:contents">
        {!root && (
          <span
            className={cn(
              "relative shrink-0 @min-[45rem]:h-0 @min-[45rem]:border-fig-ink",
              heavy ? "font-semibold @min-[45rem]:border-t-[3px]" : "@min-[45rem]:border-t",
              probability === undefined ? "hidden @min-[45rem]:block @min-[45rem]:w-6" : "@min-[45rem]:w-16",
            )}
          >
            {probability !== undefined && (
              <span className="@min-[45rem]:absolute @min-[45rem]:inset-x-0 @min-[45rem]:bottom-0.5 @min-[45rem]:text-center">
                {(probability * 100).toFixed(0)}%
              </span>
            )}
          </span>
        )}
        <div
          className={cn("flex items-center @min-[45rem]:py-2", !root && "@min-[45rem]:pl-2")}
          style={children.length ? { minWidth: `calc(${widths[depth]}ch + 1.5rem)` } : undefined}
        >
          <span className={heavy ? "font-semibold" : undefined}>
            {node.outcome !== undefined && (
              <svg width={18} height={18} aria-hidden className="mr-1.5 inline-block align-[-3px]">
                <StateDot cx={9} cy={9} r={8} outcome={node.outcome} />
              </svg>
            )}
            {node.label}
          </span>
          {children.length > 0 && <span aria-hidden className="ml-2 hidden min-w-3 flex-1 border-t border-fig-ink @min-[45rem]:block" />}
        </div>
      </div>
      {children.length > 0 && (
        <ul className="ml-1.5 @min-[45rem]:ml-0 @min-[45rem]:flex @min-[45rem]:flex-col">
          {children.map((child, i) => (
            <Node key={i} node={child} depth={depth + 1} widths={widths} />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * A tree of sequential outcomes, or of the cases an error or a noise source
 * splits into. Probabilities come from the caller's own Born-rule computation.
 */
export function MeasurementTree({ root, ariaLabel }: { root: MeasurementTreeNode; ariaLabel: string }) {
  return (
    <Figure className="not-prose @container">
      <ul aria-label={ariaLabel} className="font-sans text-t1 leading-snug [&_var]:font-serif [&_var]:text-[1.08em]">
        <Node node={root} depth={0} widths={columnWidths(root)} />
      </ul>
    </Figure>
  );
}
