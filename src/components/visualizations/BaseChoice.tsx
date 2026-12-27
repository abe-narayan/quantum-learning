"use client";

import { Segmented } from "@/components/figure/controls";

/** Picks the base a in the order-finding figures: one button per base, in a row. */
export function BaseChoice({ bases, value, onChange }: { bases: readonly number[]; value: number; onChange: (a: number) => void }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans">
      <span aria-hidden>Base a</span>
      <Segmented
        label="Base a"
        className="w-full max-w-md grid-cols-4 @lg:grid-cols-7 [&>button:last-child]:col-span-2 @lg:[&>button:last-child]:col-span-1 [&>button]:text-center"
        options={bases.map((a) => ({ value: String(a), label: a }))}
        value={String(value)}
        onChange={(a) => onChange(Number(a))}
      />
    </div>
  );
}
