"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

/**
 * What a checkbox does not do by itself. It is announced as a button that
 * expands, not as a form field in the middle of a sentence. Enter opens or
 * closes the definition, and Escape closes it from anywhere inside. Without
 * scripts the checkbox still works.
 */
export function TermKeys({ children }: { children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null);

  // Set here, not in the markup: without scripts nothing could keep it true.
  useEffect(() => {
    const box = root.current?.querySelector("input");
    if (!box) return;
    const sync = () => box.setAttribute("aria-expanded", String(box.checked));
    box.setAttribute("role", "button");
    sync();
    box.addEventListener("change", sync);
    return () => box.removeEventListener("change", sync);
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    const box = event.currentTarget.querySelector("input");
    if (!box) return;
    if (event.key === "Enter" && event.target === box) {
      box.click();
    } else if (event.key === "Escape" && box.checked) {
      box.click();
      box.focus();
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <span ref={root} className="term group/term" onKeyDown={onKeyDown}>
      {children}
    </span>
  );
}
