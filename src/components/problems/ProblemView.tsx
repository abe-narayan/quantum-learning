import type { LessonMetaWithSlug } from "@/lib/content/types";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import type { Problem } from "@/lib/problems/types";
import { neighbors } from "./problemSequence";
import { prerenderProblemMath } from "./renderProblemMath";
import { ProblemViewClient } from "./ProblemViewClient";
import { FirstWorkInvite } from "@/components/account/FirstWorkInvite";
import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";

/**
 * Typesets the problem's math on the server and hands the markup to the client,
 * so no renderer is downloaded (see `mathRuns.ts`).
 */
export function ProblemView({ problem, allLessons }: { problem: Problem; allLessons: LessonMetaWithSlug[] }) {
  const lesson = allLessons.find((entry) => entry.slug === problem.meta.lesson);
  const { next, nextLesson } = neighbors(problem.meta.slug, allLessons);
  return (
    <ProblemViewClient
      problem={problem}
      math={prerenderProblemMath(problem)}
      lessonSlug={lesson?.slug}
      lessonTitle={lesson?.title}
      next={
        next
          ? { slug: next.slug, lesson: nextLesson && { slug: nextLesson.slug, title: curlQuotes(nextLesson.title) } }
          : null
      }
      offer={accountsEnabled() ? <FirstWorkInvite key={problem.meta.slug} page="problem" slug={problem.meta.slug} emails={emailEnabled()} /> : null}
    />
  );
}
