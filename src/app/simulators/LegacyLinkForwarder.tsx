"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { legacySimulatorTarget } from "@/lib/simulatorLinks";

/**
 * Every simulator used to live on `/simulators`, so links people saved point at
 * `/simulators#id` or `/simulators?params`. A server never sees the fragment,
 * so this has to happen here.
 */
export function LegacyLinkForwarder({ ids }: { ids: string[] }) {
  const router = useRouter();

  useEffect(() => {
    const target = legacySimulatorTarget(window.location.search, window.location.hash, ids);
    if (target) router.replace(target);
  }, [router, ids]);

  return null;
}
