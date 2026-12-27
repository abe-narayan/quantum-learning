"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AGE_BLOCK_COOKIE, blockedByAge } from "@/lib/accounts/age";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { ACCOUNT_KEY, hasSession, useAccountsOn } from "./enabled";

/** "no", or the lesson the line was first shown on. */
export const OFFER_KEY = "studyquantum:account-offer";

export function offerFor(stored: string | null, slug: string): boolean {
  return stored === null || stored === slug;
}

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
  lesson: (emails: boolean) =>
    `Keep this on your other devices? A free account does that${
      emails ? ", and it can email you a weekly summary or a review reminder if you like" : ""
    }. Or keep going without one.`,
  progress: (emails: boolean) =>
    `This is saved in this browser only. A free account keeps it on your other devices too${
      emails ? ", and it can email you a summary on Mondays if you like" : ""
    }. Or keep going without one.`,
  /** Shown only where email is on: the reminder is the reason to want an account there. */
  review: () =>
    "Want to know when problems are ready? A free account can email you a reminder, at most once a week, and it keeps your progress on every device. Or keep going without one and look here when you like.",
};

/** One sentence and two equal ways on. Render it only on a build with accounts. */
export function AccountInvite({ words, next, className }: { words: string; next: string; className?: string }) {
  const may = useMayInvite();
  const [declined, setDeclined] = useState(false);
  const reply = useRef<HTMLParagraphElement>(null);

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
            setDeclined(true);
          }}
        >
          No thanks
        </button>
      </p>
    </div>
  );
}

/**
 * The invitation under a finished lesson. It stays on the first lesson it was
 * shown on and is never shown under another.
 */
export function AccountOffer({ slug, emails }: { slug: string; emails: boolean }) {
  const on = useAccountsOn();
  const snapshot = useLearningSnapshot();
  // The lesson end asks one thing at a time. The weekly-goal question comes
  // first, and the offer waits for a later visit than the one that settles it.
  // A reader who hides progress is never asked about a goal.
  const [turn, setTurn] = useState<boolean | null>(null);
  if (turn === null && snapshot) {
    const settled = snapshot.prefs.goalAsked === true || snapshot.prefs.hideProgress === true;
    setTurn(settled && mayInvite() && offerFor(window.localStorage.getItem(OFFER_KEY), slug));
  }
  const show = on && turn === true;

  useEffect(() => {
    if (show) rememberOffer(slug);
  }, [show, slug]);

  return show ? <AccountInvite words={INVITE_WORDS.lesson(emails)} next={`/lessons/${slug}`} className="w-full" /> : null;
}
