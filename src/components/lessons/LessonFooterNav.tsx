import Link from "next/link";
import type { Course, LessonMetaWithSlug, PillarInfo } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export type NextCourse = {
  course: Course;
  lesson: LessonMetaWithSlug;
  /** Prerequisites the finished course does not supply. */
  alsoNeeds: Course[];
  /** False for a course that is merely open now and does not build on the finished one. */
  buildsOnIt: boolean;
};

/**
 * Where to go after a lesson: previous and next, and at the end of a course the
 * courses that continue from it.
 *
 * There is always a way forward: the next lesson, else the courses this one
 * continues into, else the course page, else the pillar, else the catalog.
 */
export function LessonFooterNav({
  prevLesson,
  nextLesson,
  finishedCourse,
  nextCourseSuggestions,
  pillar,
  course,
  courseHref,
}: {
  prevLesson: LessonMetaWithSlug | null;
  nextLesson: LessonMetaWithSlug | null;
  /** Set on the last lesson of a course. */
  finishedCourse: Course | undefined;
  /** From `nextCoursesAfter`, courses the reader can start first. */
  nextCourseSuggestions: NextCourse[];
  pillar: PillarInfo | undefined;
  course?: Course | undefined;
  courseHref?: string | undefined;
}) {
  // The way out is left off only when a course above can be started now: one
  // that still needs something else is no way onward.
  const hasStartableSuggestion = nextCourseSuggestions.some((s) => s.alsoNeeds.length === 0);
  const courseLinks = finishedCourse
    ? [
        ...(courseHref ? [{ href: courseHref, label: "Review this course" }] : []),
        ...(hasStartableSuggestion
          ? []
          : [
              pillar
                ? { href: `/learn#${pillar.slug}`, label: `More in ${pillar.title}` }
                : { href: "/learn", label: "Browse all courses" },
            ]),
      ]
    : [];
  const hasCourseRows = Boolean(finishedCourse) && nextCourseSuggestions.length + courseLinks.length > 0;

  const next = nextLesson
    ? { href: `/lessons/${nextLesson.slug}`, label: "Next lesson", title: nextLesson.title }
    : finishedCourse
      ? null
      : {
          href: courseHref ?? (pillar ? `/learn#${pillar.slug}` : "/learn"),
          label: "Continue",
          title: courseHref && course ? course.title : pillar ? pillar.title : "All courses",
        };

  const halves = [
    prevLesson
      ? { href: `/lessons/${prevLesson.slug}`, label: "Previous lesson", title: prevLesson.title }
      : null,
    next,
  ];

  return (
    <nav aria-label="Lesson navigation" className="mt-8">
      {finishedCourse ? (
        <div className={hasCourseRows ? undefined : "mb-8"}>
          <p className="mb-3.5 max-w-measure text-t2">This is the last lesson of {finishedCourse.title}.</p>
          {nextCourseSuggestions.length > 0 ? (
            <p className="mt-7 mb-2.5 text-t2 font-semibold">
              {nextCourseSuggestions.every((s) => s.buildsOnIt)
                ? "Continues into"
                : "Courses you can start now"}
            </p>
          ) : null}
          <ul className="rows">
            {nextCourseSuggestions.map(({ course: suggested, lesson, alsoNeeds }) => (
              <li key={suggested.slug}>
                <Link href={`/lessons/${lesson.slug}`} className="block py-4 no-underline">
                  <span className="name">Start {suggested.title}</span>
                  {alsoNeeds.length > 0 ? (
                    <span className="block text-t1 text-ink-2">
                      Also needs {alsoNeeds.map((needed) => needed.title).join(" and ")}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
            {courseLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block py-4 no-underline">
                  <span className="name">{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Under the course rows, their last hairline is this block's top rule. */}
      <div
        className={cn(
          "grid grid-cols-2 gap-x-8 border-b border-rule max-[700px]:grid-cols-1",
          !hasCourseRows && "border-t",
        )}
      >
        {halves.map((half, i) =>
          half ? (
            <Link
              key={half.label}
              href={half.href}
              className={cn(
                "group block pt-4 pb-4.5 no-underline",
                i === 1 &&
                  "col-start-2 text-right max-[700px]:col-start-1 max-[700px]:border-rule max-[700px]:text-left",
                i === 1 && halves[0] && "max-[700px]:border-t",
              )}
            >
              <span className="block text-t1 text-ink-2">{half.label}</span>
              <span className="mt-0.5 block text-t3 leading-[1.3] font-semibold group-hover:underline">
                {half.title}
              </span>
            </Link>
          ) : null,
        )}
      </div>
    </nav>
  );
}
