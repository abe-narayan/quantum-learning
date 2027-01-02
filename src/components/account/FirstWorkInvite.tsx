"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useInApp } from "@/lib/inApp";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { AccountInvite, INVITE_WORDS, neverOffered, rememberOffer } from "./AccountOffer";
import { offered } from "./popupRule";

/**
 * The offer of an account in the page itself, once: under the first finished
 * lesson, or under a first problem solved on its own page, whichever comes
 * first. The popup takes over two finished things later. Render it only on a
 * build with accounts, keyed by page.
 */
export function FirstWorkInvite({ page, slug, emails }: { page: "lesson" | "problem"; slug: string; emails: boolean }) {
  const snapshot = useLearningSnapshot();
  const path = usePathname();
  const inApp = useInApp();
  /** What had been finished when this page view made the offer. */
  const [work, setWork] = useState<{ lessons: number; problems: number } | null>(null);
  useEffect(() => {
    if (work) rememberOffer(offered(work, Date.now()));
  }, [work]);
  if (!snapshot || snapshot.prefs.hideProgress) return null;

  const done = page === "lesson" ? snapshot.lessons.get(slug)?.completed : snapshot.problems.get(slug)?.solved;
  if (!done) return null;
  if (!work) {
    const lessons = [...snapshot.lessons.values()].filter((lesson) => lesson.completed).length;
    const problems = [...snapshot.problems.values()].filter((problem) => problem.solved).length;
    // The problems answered inside a first lesson do not make it a later one.
    const first = page === "lesson" ? lessons === 1 : lessons + problems < 3;
    if (first && neverOffered()) setWork({ lessons, problems });
    return null;
  }
  return <AccountInvite words={INVITE_WORDS.first(emails, page, inApp)} next={path} className="mt-6 border-t border-rule pt-5" />;
}
