import type { ReactNode } from "react";
import { COLOR, NARROW } from "./spec";
import type { Drawing } from "./FigureCanvas";

/* A narrow phone, a wider phone and the text column. */
const WIDTHS = [288, 350, 560] as const;

/**
 * A drawing made wholly on the server, for a page that should send no figure
 * code to the browser. It is drawn at each width, and CSS shows the widest
 * that fits.
 */
export function StaticSheets({
  id,
  label,
  draw,
}: {
  /** Unique on the page: it names the patterns inside each drawing. */
  id: string;
  /** Text equivalent. */
  label: string;
  draw: (frame: { width: number; narrow: boolean; id: string }) => Pick<Drawing, "height" | "content">;
}) {
  return (
    <div className="@container w-full min-w-0">
      <style href="static-sheets" precedence="default">
        {WIDTHS.slice(1)
          .map(
            (width, i) =>
              `.ss${i + 1}{display:none}@container (min-width:${width}px){.ss${i + 1}{display:block}.ss${i}{display:none}}`
          )
          .join("")}
      </style>
      {WIDTHS.map((width, i): ReactNode => {
        const { height, content } = draw({ width, narrow: width < NARROW, id: `${id}-${i}` });
        return (
          <svg
            key={width}
            className={`ss${i}`}
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={label}
            fill={COLOR.ink}
            style={{ maxWidth: "100%", height: "auto" }}
          >
            {content}
          </svg>
        );
      })}
    </div>
  );
}
