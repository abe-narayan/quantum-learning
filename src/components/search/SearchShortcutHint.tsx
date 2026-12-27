"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * The name of the key that opens the search overlay, on the platform the
 * reader is actually using.
 *
 * A Mac reader who is told to press "Ctrl K" concludes there is no shortcut
 * for them, and the places that name it (the glossary's and the lesson
 * index's empty states) are read by someone who has just failed to find
 * something.
 *
 * Read through `useSyncExternalStore` rather than an effect: the
 * server render and the pre-hydration client render both take
 * `getServerSnapshot`, so there is no hydration mismatch and no
 * setState-in-effect cascade. The platform never changes mid-session, so
 * `subscribe` has nothing to subscribe to.
 */
const NEVER_CHANGES = () => () => {};

function isApplePlatformSnapshot(): boolean {
  return /mac|iphone|ipad|ipod/i.test(navigator.userAgent);
}

/** Non-Apple is the majority case, so it's what renders before hydration. */
function isApplePlatformServerSnapshot(): boolean {
  return false;
}

/** `"⌘ K"` on Apple hardware, `"Ctrl K"` everywhere else. */
export function useSearchShortcutLabel(): string {
  const isApplePlatform = useSyncExternalStore(
    NEVER_CHANGES,
    isApplePlatformSnapshot,
    isApplePlatformServerSnapshot
  );
  return isApplePlatform ? "⌘ K" : "Ctrl K";
}

/**
 * The shortcut rendered as a `<kbd>` for use mid-sentence in prose.
 *
 * `<kbd>`, not a styled `<span>`: this is literally "the key to press", which
 * is the element's one job, and it is what a screen reader needs in order to
 * announce it as input rather than as a stray word in the paragraph.
 */
export function SearchShortcutHint({ className }: { className?: string }) {
  const label = useSearchShortcutLabel();
  return <kbd className={cn("whitespace-nowrap font-sans font-semibold", className)}>{label}</kbd>;
}
