"use client";

import { useId, useState } from "react";
import { WHY_MAX, WHY_PREFIX, parseWhy, type Why } from "@/lib/learning/practice";

function readWhy(slug: string): string {
  try {
    return parseWhy(window.localStorage.getItem(WHY_PREFIX + slug));
  } catch {
    return "";
  }
}

/**
 * An optional line for the reader's reason, offered before the solution opens
 * and shown beside it after. Only mounted in the browser, once there has been
 * an answer.
 */
export function SayWhy({ slug, revealed }: { slug: string; revealed: boolean }) {
  const id = useId();
  const [text, setText] = useState(() => readWhy(slug));

  function change(next: string) {
    setText(next);
    try {
      // A cleared line is stored as empty: a removed one would come back from
      // the reader's account at the next sync.
      const why: Why = { text: next.trim() ? next : "", at: Date.now() };
      window.localStorage.setItem(WHY_PREFIX + slug, JSON.stringify(why));
    } catch {
      // Blocked or full storage: the line lasts as long as the page does.
    }
  }

  if (revealed) {
    return text.trim() ? (
      <p className="mt-2 wrap-anywhere">
        <span className="font-semibold">Your reason: </span>
        {text}
      </p>
    ) : null;
  }

  return (
    // Short of the full measure and darker than the hairlines, so its line is not
    // read as a section divider. The gap and the ring's zero offset keep the
    // focus ring off the label.
    <div className="flex max-w-[28rem] flex-col gap-y-1 pb-3">
      <label htmlFor={id} className="text-t1">
        Why that answer? One sentence, saved with your progress (optional)
      </label>
      <textarea
        id={id}
        rows={1}
        value={text}
        maxLength={WHY_MAX}
        autoComplete="off"
        onChange={(event) => change(event.target.value)}
        className="field-sizing-content min-h-11 w-full resize-none border-b border-ink-2 bg-transparent pt-4 pb-1 leading-6 focus:border-ink focus-visible:outline-offset-0"
      />
    </div>
  );
}
