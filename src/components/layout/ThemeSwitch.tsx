"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  getServerThemeSnapshot,
  getThemeSnapshot,
  setTheme,
  subscribe,
  type Theme,
} from "@/components/layout/themeStore";
import { cn } from "@/lib/utils";

const OPTIONS: [Theme, string][] = [
  ["light", "Light"],
  ["dark", "Dark"],
  ["system", "System"],
];

/** `name` keeps the radio groups of two switches on one page apart. */
export function ThemeSwitch({ name, className }: { name: string; className?: string }) {
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerThemeSnapshot);

  // In development React's Strict Mode remount drops the attribute the no-flash
  // script put on <html>. In production this writes what is already there.
  useLayoutEffect(() => {
    applyTheme(getThemeSnapshot());
  }, []);

  return (
    <fieldset className={cn("min-w-0", className)}>
      {/* Under 360 the word takes its own line above the control. */}
      <legend className="float-left mr-3.5 text-t1 leading-[2.875rem] text-ink-2 max-[360px]:w-full max-[360px]:leading-8">Theme</legend>
      <div className="inline-flex max-w-full flex-wrap rounded-[3px] border border-ink">
        {OPTIONS.map(([value, label]) => (
          <label
            key={value}
            className="relative flex h-11 min-w-18 cursor-pointer items-center justify-center border-ink text-t1 font-medium not-first:border-l has-checked:bg-ink has-checked:text-page has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink min-[421px]:min-w-19 forced-colors:has-checked:underline"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
              className="absolute inset-0 m-0 size-full cursor-pointer rounded-none border-0 opacity-0 checked:border-0"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
