import Link from "next/link";
import { Fragment } from "react";
import { IntentLink } from "@/components/ui/IntentLink";
import { COURSES, PILLARS, getCourse, getCoursesByPillar } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { DIFFICULTY_LABEL, type Course, type Pillar } from "@/lib/content/types";
import { PILLAR_VISUALS } from "@/lib/design/pillars";
import { ENTRY_BAR_MATH } from "@/lib/entryBar";
import { CourseFigure } from "./courseFigures";
import styles from "./library.module.css";

const GROUPS: { pillar: Pillar; heading: string }[] = [
  { pillar: "quantum-mechanics", heading: "Quantum mechanics" },
  { pillar: "quantum-computing", heading: "Quantum computing" },
];

/** The first four courses of each of the two starting tracks. */
export const LISTED = GROUPS.map((group) => ({ ...group, courses: getCoursesByPillar(group.pillar).slice(0, 4) }));

/** The tracks with no course listed here. */
const LATER = PILLARS.filter((pillar) => !GROUPS.some((group) => group.pillar === pillar.slug));

/** One title a line, because course titles hold commas and "and". */
function Needs({ course }: { course: Course }) {
  if (course.prerequisites.length === 0) return <>Starts from {ENTRY_BAR_MATH}</>;
  return course.prerequisites.map((slug, i) => (
    <span key={slug} className={styles.need}>
      {i === 0 ? "Requires:" : "and"} {getCourse(slug)!.title}
    </span>
  ));
}

export function CourseList() {
  return (
    <div className={`wrap ${styles.courses}`}>
      {LISTED.map(({ pillar, heading, courses }) => (
        <section key={pillar} className={styles.group} aria-labelledby={`${pillar}-courses`}>
          <h2 id={`${pillar}-courses`}>{heading}</h2>
          <ul className="rows mt-5">
            {courses.map((course) => (
              <li key={course.slug}>
                <IntentLink href={`/courses/${course.slug}`} className={styles.row}>
                  <CourseFigure course={course.slug} className={styles.thumb} />
                  <span className={`name ${styles.rowName}`}>{course.title}</span>
                  <span className={styles.facts}>
                    <span>{DIFFICULTY_LABEL[course.difficulty]}</span>
                    <span>{LESSON_METAS.filter((l) => l.course === course.slug).length} lessons</span>
                  </span>
                  <span className={`small ${styles.needs}`}>
                    <Needs course={course} />
                  </span>
                </IntentLink>
              </li>
            ))}
          </ul>
          <p className={styles.all}>
            <Link href={PILLAR_VISUALS[pillar].route} prefetch={false} className="btn-text">
              All {getCoursesByPillar(pillar).length} {heading.toLowerCase()} courses
            </Link>
          </p>
        </section>
      ))}
      <p className={styles.later}>
        {LATER.map((pillar, i) => (
          <Fragment key={pillar.slug}>
            {i > 0 && (i === LATER.length - 1 ? " and " : ", ")}
            <Link href={PILLAR_VISUALS[pillar.slug].route} prefetch={false} className={`underline ${styles.track}`}>
              {pillar.title}
            </Link>
          </Fragment>
        ))}{" "}
        build on these two tracks.
      </p>
      <p className={styles.all}>
        <Link href="/learn" prefetch={false} className="btn-text">
          All {COURSES.length} courses
        </Link>
      </p>
    </div>
  );
}
