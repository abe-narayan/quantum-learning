import Link from "next/link";
import { NextLessonAction } from "@/components/curriculum/NextLessonAction";
import type { CourseRowData } from "@/components/curriculum/CourseRow";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { PILLARS, getCourse } from "@/lib/content/curriculum";
import { getLessonMeta } from "@/lib/content/lessons";
import { START_LEARNING_HREF, START_LEARNING_SLUG } from "@/lib/nav";
import type { Course } from "@/lib/content/types";

/**
 * The head of a track page: name and one sentence at the left, the one button
 * and the size of the track beside it. `rows` are the courses in reading order.
 */
export function TrackHead({
  title,
  lede,
  courses,
  rows,
}: {
  title: string;
  lede: string;
  courses: Course[];
  rows: CourseRowData[];
}) {
  const lessons = rows.reduce((sum, row) => sum + row.lessons.length, 0);
  const hours = Math.round(courses.reduce((sum, course) => sum + course.estimatedHours, 0));
  // The other tracks that any of these courses requires something from.
  const needed = new Set(courses.flatMap((course) => course.prerequisites.map((slug) => getCourse(slug)!.pillar)));
  const from = PILLARS.filter((pillar) => needed.has(pillar.slug) && pillar.slug !== courses[0].pillar);
  const start = rows[0].lessons[0];

  return (
    <header className="grid gap-x-14 pt-6 min-[701px]:pt-10 min-[901px]:grid-cols-[minmax(0,40rem)_minmax(22rem,1fr)] min-[901px]:items-end min-[1200px]:gap-x-22">
      <div>
        <p className="small">
          <Link href="/learn" className="underline">
            Tracks
          </Link>
        </p>
        <h1 className="mt-3">{title}</h1>
        <p className="lede mt-3">{lede}</p>
      </div>
      <div className="max-w-104">
        <NextLessonAction courses={rows} finished={<p>You&rsquo;ve finished all {lessons} lessons.</p>}>
          <p className="mt-7">
            <Link href={`/lessons/${start.slug}`} className="btn leading-tight">
              Start: <WholeWords text={start.title} />
            </Link>
          </p>
          <p className="small mt-3">
            Lesson 1 of {rows[0].title}, {start.minutes} min.
          </p>
          <p className="small">Free, no account needed.</p>
        </NextLessonAction>
        <p className="small mt-3 text-pretty">
          {rows.length} courses, {lessons} lessons, about {hours} hours. Requires courses from{" "}
          {new Intl.ListFormat("en-US").format(from.map((pillar) => pillar.title))}. New to the subject? Start with{" "}
          <Link href={START_LEARNING_HREF} className="underline">
            {getLessonMeta(START_LEARNING_SLUG)!.title}
          </Link>
        </p>
      </div>
    </header>
  );
}
