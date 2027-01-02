import Link from "next/link";
import { MathText } from "@/components/ui/MathText";
import { SternGerlachScreen } from "@/components/visualizations/SternGerlachScreen";
import { getLessonMeta } from "@/lib/content/lessons";
import { START_LEARNING_HREF, START_LEARNING_SLUG } from "@/lib/nav";
import styles from "./library.module.css";

/** The first paragraph of the first lesson. A test holds it to the MDX file. */
export const HOOK =
  "In 1922, Otto Stern and Walther Gerlach fired a beam of silver atoms through a magnet whose field was stronger at the top than at the bottom, and looked at where the atoms landed.";

/** The first lesson's opening and first figure, on a page that runs off the
 *  screen. The test holds the line above the sheet to the MDX file too. */
export function LessonPreview() {
  const lesson = getLessonMeta(START_LEARNING_SLUG)!;

  return (
    <div className={styles.preview}>
      <p className="small">The first lesson opens with this experiment</p>
      <div className={styles.sheet}>
        <p className={styles.sheetTitle}>
          {/* Stretched over the whole sheet by the stylesheet. */}
          <Link href={START_LEARNING_HREF} prefetch={false} className={`underline ${styles.sheetLink} ${styles.sheetOpen}`}>
            {lesson.title}
          </Link>
        </p>
        <div className={styles.sheetText}>
          <p>
            <MathText text={lesson.description} />
          </p>
          <p>{HOOK}</p>
        </div>
        <SternGerlachScreen />
      </div>
      <p className={styles.guess}>
        <Link href="/try" prefetch={false} className={`underline ${styles.sheetLink}`}>
          Guess what happens with three magnets in a row
        </Link>
      </p>
    </div>
  );
}
