"use client";

import { usePathname } from "next/navigation";
import { useInApp } from "@/lib/inApp";
import { asksAboutGoal } from "@/lib/learning/prefs";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { AccountInvite, INVITE_WORDS } from "./AccountOffer";
import { mayAsk } from "./popupRule";

/**
 * The offer of an account in the page itself, where the first lesson was
 * finished or the first problem solved. The popup takes over from the second
 * lesson and the third problem. Render it only on a build with accounts.
 */
export function FirstWorkInvite({ page, slug, emails }: { page: "lesson" | "problem"; slug: string; emails: boolean }) {
  const snapshot = useLearningSnapshot();
  const path = usePathname();
  const inApp = useInApp();
  if (!snapshot || snapshot.prefs.hideProgress) return null;

  const done = page === "lesson" ? snapshot.lessons.get(slug)?.completed : snapshot.problems.get(slug)?.solved;
  const lessons = [...snapshot.lessons.values()].filter((lesson) => lesson.completed).length;
  const problems = [...snapshot.problems.values()].filter((problem) => problem.solved).length;
  if (!done || mayAsk(null, { lessons, problems }, 0)) return null;
  // One question at a time: the end of a lesson may be asking about a weekly goal.
  if (page === "lesson" && asksAboutGoal(snapshot.prefs, lessons)) return null;
  return <AccountInvite words={INVITE_WORDS.first(emails, page, inApp)} next={path} className="mt-6 border-t border-rule pt-5" />;
}
