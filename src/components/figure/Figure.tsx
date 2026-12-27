import type { ReactNode } from "react";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { cn } from "@/lib/utils";

/**
 * A figure with its caption below. `panel` puts the drawing on white, which is
 * only for instruments and measurements. There is no title bar. Inside another
 * panel or figure it draws no second panel and adds no second margin.
 */
export function Figure({
  panel = false,
  caption,
  credit,
  className,
  children,
}: {
  panel?: boolean;
  caption?: ReactNode;
  credit?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("my-(--gap-figure) in-[figure]:my-0", className)}>
      {/* `.panel` runs edge to edge on phones and goes plain when nested. */}
      {panel ? <div className="panel p-(--panel-pad) in-[.panel]:p-0">{children}</div> : children}
      {(caption || credit) && (
        <figcaption className="mt-3.5">
          {caption && <div className="cap">{typeof caption === "string" ? curlQuotes(caption) : caption}</div>}
          {credit && <div className="small mt-2">{credit}</div>}
        </figcaption>
      )}
    </figure>
  );
}
