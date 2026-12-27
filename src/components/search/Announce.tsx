"use client";

import { useEffect, useState } from "react";

/** Long enough that a word being typed is one announcement, not one a letter. */
const SETTLE_MS = 700;

/** Says `text` to a screen reader once it has stopped changing. */
export function Announce({ text }: { text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSaid(text), text ? SETTLE_MS : 0);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <p role="status" className="sr-only">
      {said}
    </p>
  );
}
