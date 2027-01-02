import type { ReactNode } from "react";
import { BALMER_LINES } from "@/lib/design/balmer";
import { cn } from "@/lib/utils";

/**
 * Hydrogen's four visible lines at their true spacing, in ink (color means a
 * wavelength only on the spectrum band). The wordmark opens the spacing up to
 * stay legible at 30px; at this width the real one reads.
 */
export function LoadingMark({ small = false }: { small?: boolean }) {
  const [width, height] = small ? [28, 12] : [66, 24];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="sq-mark shrink-0 fill-ink"
    >
      {BALMER_LINES.map((line, i) => {
        // Thinner when small, so that the two violet lines stay apart.
        const w = [2, 2, 2.5, 3][i] * (small ? 0.6 : 1);
        return (
          <rect
            key={line.name}
            x={line.x * (width - 2) + 1 - w / 2}
            width={w}
            height={height}
            // Negative, so that all four are mid-cycle from the first frame.
            style={{ animationDelay: `${i * 150 - 1200}ms` }}
          />
        );
      })}
    </svg>
  );
}

/** Every loading state: the mark, what is loading, and after 10 s what to do. */
export function Loading({
  children,
  role = "status",
  className,
}: {
  children: ReactNode;
  /** `null` inside an element that is already the status region. */
  role?: "status" | null;
  className?: string;
}) {
  return (
    // Search results must not quote "Still loading. Reload the page."
    <div data-nosnippet="" role={role ?? undefined} className={cn("sq-wait", className)}>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <LoadingMark />
        {children}
      </p>
      <p className="sq-late mt-2">Still loading. Reload the page.</p>
    </div>
  );
}
