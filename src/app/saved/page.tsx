import type { Metadata } from "next";
import { getCourse } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { buildPageMetadata } from "@/lib/pageMetadata";
import { SavedList, type LessonNames } from "./SavedList";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Saved lessons",
    description: "The lessons you saved for later and the notes you wrote on them.",
    path: "/saved",
  }),
  // A reader's own list: there is nothing here for a search result.
  robots: { index: false },
};

export default async function SavedPage() {
  // Only names cross to the browser; the list itself is read there.
  const names: LessonNames = Object.fromEntries(
    (await getAllLessonsMeta()).map((lesson) => [
      lesson.slug,
      { title: curlQuotes(lesson.title), course: getCourse(lesson.course)?.title ?? "" },
    ]),
  );

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Saved lessons</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">Lessons you saved for later, and the notes you wrote on them.</p>
        <div className="mt-11 max-w-195 max-[700px]:mt-7">
          <SavedList names={names} />
        </div>
      </div>
    </div>
  );
}
