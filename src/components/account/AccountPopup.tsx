"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { asksAboutGoal } from "@/lib/learning/prefs";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { cn } from "@/lib/utils";
import { countVisit } from "@/lib/visitCounts";
import { mayInvite, OFFER_KEY, rememberOffer, useMayInvite } from "./AccountOffer";
import { afterNotNow, asked, mayAsk, POPUP_FREE, POPUP_TITLE, popupWords, type Work } from "./popupRule";

/** Long enough to read "Marked done", or a verdict and why it is right. */
const PAUSE = { lesson: 2000, problem: 6000 };

/** What the card says, and what to remember once it has been seen. */
type Showing = { work: Work; record: string };

/**
 * One small card in the corner, a moment after the reader finishes a lesson or
 * solves a problem, inviting them to make an account. It holds nothing back and
 * never takes the focus. A reader who has already clicked or typed is on to the
 * next thing, and is not stopped. Render it only on a build with accounts, keyed
 * by page.
 */
export function AccountPopup({ page, emails }: { page: keyof typeof PAUSE; emails: boolean }) {
  const snapshot = useLearningSnapshot();
  const may = useMayInvite();
  const path = usePathname();
  const titleId = useId();
  const [shown, setShown] = useState<Showing | null>(null);
  const [declined, setDeclined] = useState(false);
  const card = useRef<HTMLElement>(null);
  const spot = useRef<HTMLParagraphElement>(null);
  /** Finished so far, as last seen on this page. */
  const seen = useRef<Work | null>(null);

  let lessons = 0;
  let problems = 0;
  for (const lesson of snapshot?.lessons.values() ?? []) if (lesson.completed) lessons += 1;
  for (const problem of snapshot?.problems.values() ?? []) if (problem.solved) problems += 1;
  // A reader who hides their progress has said what they think of counting it.
  const ready = snapshot !== null && !snapshot.prefs.hideProgress;
  // One question on a page view: where the end of a lesson has asked about a
  // weekly goal, no account is offered, answered or not.
  const otherQuestion = page === "lesson" && snapshot !== null && asksAboutGoal(snapshot.prefs, lessons);
  const askedGoal = useRef(false);
  const arrived = useRef<number | null>(null);

  useEffect(() => {
    arrived.current ??= Date.now();
    if (!ready) return;
    const before = seen.current;
    seen.current = { lessons, problems };
    // A problem answered inside a lesson is the middle of one, so the card waits for the end.
    if (before === null || (page === "lesson" ? lessons <= before.lessons : problems <= before.problems)) return;
    if (otherQuestion) askedGoal.current = true;
    if (askedGoal.current) return;

    const work = { lessons, problems };
    const timer = setTimeout(
      () => {
        stop();
        if (!mayInvite() || document.visibilityState !== "visible") return;
        const stored = window.localStorage.getItem(OFFER_KEY);
        const now = Date.now();
        if (!mayAsk(stored, work, now, arrived.current ?? now)) return;
        setDeclined(false);
        setShown({ work, record: asked(stored, work, now) });
      },
      PAUSE[page],
    );
    // On the way down, so the press that finished the work is not counted.
    const stop = () => {
      clearTimeout(timer);
      document.removeEventListener("click", stop, true);
      document.removeEventListener("keydown", stop, true);
    };
    document.addEventListener("click", stop, true);
    document.addEventListener("keydown", stop, true);
    return stop;
  }, [page, ready, otherQuestion, lessons, problems]);

  const open = shown !== null && may;
  const record = shown?.record;

  // One that the reader never scrolled to was not a showing.
  useEffect(() => {
    if (!open || !record || !card.current) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        rememberOffer(record);
        countVisit("Was offered an account");
        watch.disconnect();
      },
      { threshold: 0.5 },
    );
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open, record]);

  useEffect(() => {
    if (!open) return;
    let frame = 0;
    // A control reached by keyboard must not sit unseen behind the card, so the
    // card gives way. That is no answer, and nothing is remembered as one.
    const giveWay = (event: FocusEvent) => {
      const target = event.target;
      // A click on plain text focuses the page around the card, which hides nothing.
      if (!(target instanceof HTMLElement) || !card.current) return;
      if (card.current.contains(target) || target.contains(card.current)) return;
      cancelAnimationFrame(frame);
      // The browser scrolls to the control only after this event.
      frame = requestAnimationFrame(() => {
        const a = card.current?.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        if (a && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) setShown(null);
      });
    };
    document.addEventListener("focusin", giveWay);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", giveWay);
    };
  }, [open]);

  // The pressed button is gone, so the answer takes the focus and is read out.
  useEffect(() => {
    if (declined) spot.current?.focus({ preventScroll: true });
  }, [declined]);

  function notNow() {
    if (shown) rememberOffer(afterNotNow(shown.record));
    countVisit("Said no to an account");
    setDeclined(true);
    setShown(null);
  }

  return (
    <>
      {/* Always there, or the words are not read out. */}
      <p ref={spot} tabIndex={-1} role="status" className="sr-only">
        {open
          ? `${POPUP_TITLE} There is a question about a free account on this page.`
          : declined
            ? "OK. You can make one later from Account."
            : ""}
      </p>
      {open ? (
        <section
          ref={card}
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (event.key === "Escape") notNow();
          }}
          // From 1100px it lies over the side rail and ends before the text, over
          // the "Back to top" button and under the bar. On a phone, and on a
          // window too short for a card, it is part of the page, where it covers
          // neither the way on nor why an answer is right.
          className={cn(
            "fixed bottom-6 left-6 z-41 w-92 border border-ink bg-panel p-5 font-sans text-t1 leading-normal min-[1100px]:w-[min(23rem,calc(var(--margin)+var(--rail)+var(--rail-gap)-2.25rem))] print:hidden",
            "opacity-100 transition-opacity starting:opacity-0",
            "max-[700px]:static max-[700px]:mt-8 max-[700px]:w-auto max-[700px]:p-4",
            "[@media(max-height:36rem)]:static [@media(max-height:36rem)]:mt-6",
          )}
        >
          <p id={titleId} className="text-t3 leading-tight font-semibold">
            {POPUP_TITLE}
          </p>
          <p className="mt-2 text-pretty">
            {popupWords(shown.work, emails)} {POPUP_FREE}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            {/* Both answers look the same. */}
            <Link href={`/account?next=${encodeURIComponent(path)}`} prefetch={false} className="btn-text">
              Make a free account
            </Link>
            <button type="button" className="btn-text" onClick={notNow}>
              Not now
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
