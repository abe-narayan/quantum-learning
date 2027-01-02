"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AGE_BLOCK_COOKIE, blockedByAge } from "@/lib/accounts/age";
import { countVisit } from "@/lib/visitCounts";
import { ACCOUNT_KEY, hasSession } from "./enabled";

/** "no", or when an account was last offered (popupRule.ts). */
export const OFFER_KEY = "studyquantum:account-offer";

/** A "no" given anywhere, or a refused age answer, ends every invitation in this browser. */
export function rememberOffer(value: string) {
  try {
    window.localStorage.setItem(OFFER_KEY, value);
  } catch {
    // Nothing to do: blocked storage is never invited.
  }
}

/**
 * Whether this browser may be invited to make an account, on a build that has
 * them. Not a signed-in reader, not one who said no, not a browser that has had
 * an account (a deleted one too), not one whose age answer was refused, and not
 * where a "no" or a sign-in could not be kept.
 */
export function mayInvite(): boolean {
  try {
    return (
      navigator.cookieEnabled &&
      !hasSession() &&
      !blockedByAge() &&
      window.localStorage.getItem(OFFER_KEY) !== "no" &&
      window.localStorage.getItem(ACCOUNT_KEY) === null
    );
  } catch {
    return false;
  }
}

/** One who may be invited, and has not been yet by a page or the popup. */
export const neverOffered = () => mayInvite() && window.localStorage.getItem(OFFER_KEY) === null;

/**
 * The same rule for the parser: it marks its parent with `data-invite` before
 * the page is painted, so the home page's line does not change under the reader.
 * A test runs both over the same browsers.
 */
export const INVITE_SCRIPT = `(function(){try{
var s=localStorage;
if(navigator.cookieEnabled&&!/(^|;)\\s*(sq_in|${AGE_BLOCK_COOKIE})=1\\s*(;|$)/.test(document.cookie)
&&s.getItem(${JSON.stringify(OFFER_KEY)})!=="no"&&s.getItem(${JSON.stringify(ACCOUNT_KEY)})===null)
document.currentScript.parentNode.setAttribute("data-invite","")
}catch(e){}})()`;

/** Another tab said no or signed in, or Back brought an old page out of memory. */
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("pageshow", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("pageshow", listener);
  };
}

export function useMayInvite(): boolean {
  return useSyncExternalStore(subscribe, mayInvite, () => false);
}

/** What each place says. A build that can't send email doesn't promise any. */
export const INVITE_WORDS = {
  first: (emails: boolean, page: "lesson" | "problem" = "problem", inApp = false) => {
    // After a lesson, the line beside "Done" has already said where it is saved.
    const where = inApp
      ? "This is saved in this app’s browser only, and may not be there when you open the site in your usual browser. "
      : page === "problem"
        ? "This is saved in this browser only. "
        : "";
    const reminder =
      emails && page === "problem" ? ", and can email you a review reminder, at most once a week, if you like" : "";
    return `${where}A free account keeps your finished lessons, answers and reviews on every device${reminder}. You can delete it at any time.`;
  },
  progress: (emails: boolean) =>
    `This is saved in this browser only. A free account keeps it on your other devices too${
      emails ? ", and it can email you a summary on Mondays if you like" : ""
    }. Or keep going without one.`,
  /** Shown only where email is on: the reminder is the reason to want an account there. */
  review: () =>
    "A free account can email you a review reminder, at most once a week, and it keeps your progress on every device. Or keep going without one and look here when you like.",
};

/** One sentence and two equal ways on. Render it only on a build with accounts. */
export function AccountInvite({ words, next, className }: { words: string; next: string; className?: string }) {
  const may = useMayInvite();
  const [declined, setDeclined] = useState(false);
  const reply = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (may) countVisit("Was offered an account");
  }, [may]);

  // The pressed button is gone, so the answer takes the focus and is read out.
  useEffect(() => {
    if (declined) reply.current?.focus();
  }, [declined]);

  if (declined) {
    return (
      <div className={className}>
        <p ref={reply} tabIndex={-1} className="small">
          OK. You can make one later from Account.
        </p>
      </div>
    );
  }
  if (!may) return null;
  return (
    <div className={className}>
      <p className="max-w-measure text-pretty">{words}</p>
      <p className="flex flex-wrap gap-x-6">
        <Link href={`/account?next=${encodeURIComponent(next)}`} prefetch={false} className="btn-text">
          Make a free account
        </Link>
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            rememberOffer("no");
            countVisit("Said no to an account");
            setDeclined(true);
          }}
        >
          No thanks
        </button>
      </p>
    </div>
  );
}
