"use client";

import { EMAIL_CHOICE_WORDING } from "@/lib/accounts/emailChoices";
import type { EmailPrefs } from "@/lib/accounts/types";

export const NO_EMAILS: EmailPrefs = { progress: false, reviews: false, lessons: false };

const LISTS = ["progress", "reviews", "lessons"] as const;

export function EmailChoices({
  value,
  under16,
  onChange,
}: {
  value: EmailPrefs;
  /** The new-lessons box is shown only to readers of 16 and over. */
  under16: boolean;
  onChange: (next: EmailPrefs) => void;
}) {
  return (
    <ul className="rows mt-4">
      {LISTS.filter((list) => !under16 || list !== "lessons").map((list) => (
        <li key={list}>
          <label className="flex min-h-11 cursor-pointer gap-3 py-3">
            <input
              type="checkbox"
              name={list}
              className="mt-0.5"
              checked={value[list]}
              onChange={(e) => onChange({ ...value, [list]: e.target.checked })}
            />
            {/* The server records these words with the answer. */}
            {EMAIL_CHOICE_WORDING[list]}
          </label>
        </li>
      ))}
    </ul>
  );
}
