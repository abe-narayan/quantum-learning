"use client";

import Link from "next/link";
import { useEffect } from "react";
import { hasSession, setAccountsOn } from "./enabled";

/**
 * Called by the navigation bar, which is on every page. Starts the sync when
 * the reader is signed in; a signed-out visitor downloads none of it and sends
 * nothing to `/api`. Looked at again on each navigation, which is how a
 * sign-in is noticed.
 */
export function useAccounts(enabled: boolean, pathname: string): void {
  useEffect(() => {
    if (!enabled) return;
    setAccountsOn();
    // A failed chunk load is tried again on the next page.
    if (hasSession()) void import("./sync").then((sync) => sync.startSync()).catch(() => {});
  }, [enabled, pathname]);
}

export function AccountLink({
  className,
  current,
  onClick,
}: {
  className: string;
  current?: "page" | "true";
  onClick?: () => void;
}) {
  return (
    <Link href="/account" prefetch={false} className={className} aria-current={current} onClick={onClick}>
      Account
    </Link>
  );
}
