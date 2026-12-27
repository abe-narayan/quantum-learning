"use client";

import { useRef, useSyncExternalStore, type ComponentProps } from "react";
import { Bloch } from "@/components/figure/Bloch";

export type View = { azimuth: number; elevation: number };
export const HOME_VIEW: View = { azimuth: 30, elevation: 18 };

const clamped = (azimuth: number, elevation: number): View => ({
  azimuth,
  elevation: Math.max(-80, Math.min(80, elevation)),
});

const TURN_KEYS: Record<string, readonly [number, number]> = {
  ArrowLeft: [7, 0],
  ArrowRight: [-7, 0],
  ArrowUp: [0, 7],
  ArrowDown: [0, -7],
};

/* A phone held sideways, or a desktop at 200%: the whole sphere and its labels
   have to fit in the window, or a drag loses sight of the poles. */
const SHORT = "(height <= 500px)";
const SHORT_RADIUS = 115;

function onShort(listener: () => void) {
  const query = window.matchMedia(SHORT);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** The sphere of the figure kit, turned by dragging it or with the arrow keys. */
export function SphereView({
  view,
  onView,
  maxRadius = 180,
  ...sphere
}: Omit<ComponentProps<typeof Bloch>, "view"> & { view: View; onView: (view: View) => void }) {
  const short = useSyncExternalStore(onShort, () => window.matchMedia(SHORT).matches, () => false);
  const radius = short ? SHORT_RADIUS : maxRadius;
  const drag = useRef<(View & { x: number; y: number }) | null>(null);
  const drop = () => {
    drag.current = null;
  };

  return (
    <div
      role="group"
      aria-label="View of the sphere. Arrow keys turn it."
      tabIndex={0}
      className="touch-pan-y cursor-move select-none"
      onPointerDown={(event) => {
        // The arrow tip and the named states have their own presses.
        if (event.button !== 0 || (event.target as Element).closest("[role=slider], [role=button], [data-pick]")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, ...view };
      }}
      onPointerMove={(event) => {
        const from = drag.current;
        if (!from) return;
        onView(clamped(from.azimuth - (event.clientX - from.x) * 0.46, from.elevation + (event.clientY - from.y) * 0.46));
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={(event) => {
        const turn = event.target === event.currentTarget && TURN_KEYS[event.key];
        if (!turn) return;
        event.preventDefault();
        onView(clamped(view.azimuth + turn[0], view.elevation + turn[1]));
      }}
    >
      <Bloch {...sphere} view={view} maxRadius={radius} />
    </div>
  );
}
