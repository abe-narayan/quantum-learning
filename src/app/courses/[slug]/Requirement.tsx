"use client";

import Link from "next/link";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";

/** "Requires X / and Y", one title per line because course titles contain commas. */
export function Requirement({
  courses,
}: {
  courses: { slug: string; title: string; lessonSlugs: string[] }[];
}) {
  const completed = useShownCompleted();
  if (courses.length === 0) return <p>No earlier course needed.</p>;

  // The hanging indent keeps a wrapped title from reading as another course.
  // On a phone the padding makes each link 44px tall without overlapping the next.
  return courses.map((course, index) => (
    <p key={course.slug} className="pl-4 -indent-4 max-[700px]:py-2.5">
      {index ? "and" : "Requires"}{" "}
      <Link href={`/courses/${course.slug}`} className="underline max-[700px]:py-3">
        {course.title}
      </Link>
      {course.lessonSlugs.every((slug) => completed.has(slug)) ? ", which you have finished" : ""}
      {index === courses.length - 1 ? "." : ""}
    </p>
  ));
}
