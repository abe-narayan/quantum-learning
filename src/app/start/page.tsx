import type { Metadata } from "next";
import { Placement, type LessonNames } from "@/components/practice/Placement";
import { getLessonMeta } from "@/lib/content/lessons";
import { PLACEMENT_LESSONS } from "@/lib/learning/placement";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Where should I start?",
  description:
    "Four short questions and two problems give you a first quantum physics or quantum computing lesson to read, and the reason for it.",
  path: "/start",
});

export default function StartPage() {
  const lessons = Object.fromEntries(
    PLACEMENT_LESSONS.map((slug) => {
      const meta = getLessonMeta(slug)!;
      return [slug, { title: curlQuotes(meta.title), minutes: meta.estimatedMinutes }];
    }),
  ) as LessonNames;

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Where should I start?</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          Answer four questions and try two problems, and you’ll get one lesson to begin with.
        </p>
        <Placement lessons={lessons} />
      </div>
    </div>
  );
}
