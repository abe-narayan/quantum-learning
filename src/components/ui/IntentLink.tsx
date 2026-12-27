"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";

/**
 * A link that fetches its page when the reader points at it, focuses it or
 * touches it, not when it scrolls into view. For the navigation and long lists
 * of rows, where the default would download dozens of pages nobody opens
 * (node_modules/next/dist/docs/01-app/02-guides/prefetching.md).
 */
export function IntentLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "onPointerEnter" | "onFocus" | "onTouchStart">) {
  const [intent, setIntent] = useState(false);
  const show = () => setIntent(true);
  return (
    <Link {...props} prefetch={intent ? null : false} onPointerEnter={show} onFocus={show} onTouchStart={show} />
  );
}
