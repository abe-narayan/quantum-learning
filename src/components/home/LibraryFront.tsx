import Link from "next/link";
import { orderedLessons } from "@/components/curriculum/ContinueLearning";
import { StartActions } from "@/components/home/StartActions";
import { accountsEnabled } from "@/lib/accounts/config";
import { getLessonMeta } from "@/lib/content/lessons";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { CourseList } from "./CourseList";
import { FreeLine } from "./FreeLine";
import { LessonPreview } from "./LessonPreview";
import { SearchField } from "./SearchField";
import styles from "./library.module.css";

const FREE = "Free, with no ads. You don’t need an account.";

/**
 * The homepage: a course catalog with its first lesson lying open. Static;
 * progress is read in the browser.
 */
export async function LibraryFront() {
  const lessons = await orderedLessons();
  const first = getLessonMeta(START_LEARNING_SLUG)!;

  return (
    <div className={styles.page}>
      <div className={styles.first}>
        <div className={styles.intro}>
          <h1 className={styles.title}>
            Courses in <span>quantum mechanics</span> <span>and quantum computing</span>
          </h1>
          <p className={`lede ${styles.lede}`}>Lessons, problems and simulators, from school algebra to research papers.</p>
          <SearchField />
          <StartActions
            first={{ title: first.title, minutes: first.estimatedMinutes }}
            lessons={lessons.map(({ slug, title, course }) => [slug, title, course.slug])}
            needs={Object.fromEntries(lessons.map(({ course }) => [course.slug, course.needs]))}
            problemSlugs={getAllProblemMeta()
              .map((problem) => problem.slug)
              .join(" ")}
          />
          {accountsEnabled() ? (
            <FreeLine plain={FREE} />
          ) : (
            <p className={styles.free}>{FREE}</p>
          )}
        </div>
        <LessonPreview />
      </div>
      <CourseList />
      <p className={`wrap ${styles.maker}`}>
        Every numeric answer is recomputed by automated tests.{" "}
        <Link href="/about#verification" prefetch={false} className={`underline ${styles.about}`}>
          How answers are checked
        </Link>
      </p>
    </div>
  );
}
