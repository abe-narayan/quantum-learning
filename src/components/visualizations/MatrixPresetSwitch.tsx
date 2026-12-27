"use client";

import { useState, type ReactNode } from "react";
import { Segmented } from "@/components/figure/controls";
import { cn } from "@/lib/utils";

/** The choice of a `MatrixGridExplorer`. Its matrices arrive already typeset. */
export function MatrixPresetSwitch({
  label,
  options,
  holdHeight,
  className,
}: {
  label: string;
  options: { label: ReactNode; content: ReactNode }[];
  /** For matrices of one size, so that a choice does not move the page. */
  holdHeight: boolean;
  className?: string;
}) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, options.length - 1);

  return (
    <>
      <Segmented
        label={label}
        options={options.map((option, i) => ({ value: String(i), label: option.label }))}
        value={String(index)}
        onChange={(value) => setIndex(Number(value))}
        className={className}
      />
      {/* Every matrix takes the same cell. Where the sizes match, the tallest
          holds the room; where they differ, the others leave no hole. Each
          keeps its own sideways scroll. */}
      <div className="grid grid-cols-[minmax(0,1fr)]">
        {options.map((option, i) => (
          <div key={i} className={cn("[grid-area:1/1]", i !== index && (holdHeight ? "invisible" : "hidden"))}>
            {option.content}
          </div>
        ))}
      </div>
    </>
  );
}
