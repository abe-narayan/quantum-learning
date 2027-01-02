import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { courseRowData } from "@/components/curriculum/courseRowData";
import { MathText } from "@/components/ui/MathText";
import { accountsEnabled } from "@/lib/accounts/config";
import { PILLARS, getCoursesByPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta, getLessonMeta } from "@/lib/content/lessons";
import { DIFFICULTY_LABEL } from "@/lib/content/types";
import { contactEmail } from "@/lib/legal/facts";
import { START_LEARNING_HREF, START_LEARNING_SLUG } from "@/lib/nav";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "For teachers",
  description:
    "Using StudyQuantum with a class: free, no student accounts needed. Link to a section or a simulator setting, print lessons, and see what each course needs.",
  path: "/teachers",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "For teachers", url: `${BASE_URL}/teachers` },
]);

/** Grover's search on three qubits, item 5 marked, after two rounds. */
const EXAMPLE = "/simulators/grover-explorer?grover_n=3&grover_m=5&grover_i=2";

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-11 max-w-measure font-serif text-t3 leading-[1.55] text-pretty">
      <h2 id={id} className="font-sans text-t4">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function TeachersPage() {
  const lessons = await getAllLessonsMeta();
  const tracks = PILLARS.map((pillar) => {
    const courses = getCoursesByPillar(pillar.slug);
    const rows = courseRowData(courses, lessons);
    return {
      slug: pillar.slug,
      title: pillar.title,
      courses: courses.map((course, index) => ({
        ...course,
        lessons: rows[index].lessons.length,
        needs: rows[index].requires.join(" "),
      })),
    };
  });
  const physics = tracks.flatMap((track) => track.courses).find((course) => course.slug === "how-quantum-physics-began")!;

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">For teachers</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          The lessons, problems and simulators are free, and your students don’t need accounts to use them. You can print
          the lessons and hand them out, as long as you credit StudyQuantum. To see what a lesson is like, open{" "}
          <Link href={START_LEARNING_HREF} prefetch={false} className="underline">
            {getLessonMeta(START_LEARNING_SLUG)!.title}
          </Link>
        </p>

        <Part id="physics-class" title="For a physics class">
          <p className="mt-3">
            The course{" "}
            <Link href={`/courses/${physics.slug}`} prefetch={false} className="underline">
              {physics.title}
            </Link>{" "}
            is at school level: {physics.lessons} lessons, about {physics.estimatedHours} hours. School algebra and
            trigonometry are enough.
          </p>
          <p className="mt-3">
            There’s no separate view for teachers. To see a problem’s worked solution, open the problem, give an answer
            (a guess counts) and press “Show the solution”.
          </p>
        </Part>

        <Part id="link-a-section" title="Linking to a section">
          <p className="mt-3">
            Each section heading in a lesson has a link button after it. It shows when you point at the heading, and on
            a phone it’s always there. Press it and you’ve copied the address of that section.
          </p>
        </Part>

        <Part id="link-a-simulator" title="Linking to a simulator you’ve set up">
          <p className="mt-3">
            Set the simulator the way you want students to see it and press Copy link, because the address keeps the
            settings. This one opens Grover’s search on three qubits with |101⟩ marked, after two rounds.
          </p>
          <p className="mt-2 font-sans text-t2 wrap-anywhere">
            <Link href={EXAMPLE} prefetch={false} className="inline-block py-2 underline underline-offset-4">
              {BASE_URL.replace(/^https?:\/\//, "")}
              {/* It may wrap before a "?" or an "&", not inside a setting's name. */}
              {EXAMPLE.split(/(?=[?&])/).map((part) => (
                <Fragment key={part}>
                  <wbr />
                  {part}
                </Fragment>
              ))}
            </Link>
          </p>
        </Part>

        <Part id="print" title="Printing a lesson">
          <p className="mt-3">
            At the end of a lesson, open “Cite or print this lesson”. “Print” includes the answers to the practice
            questions and any prediction you’ve opened. “Print without answers” leaves those out, and on the last lesson
            of a course it also leaves out the checkpoint.
          </p>
        </Part>

        <Part id="classroom" title="Google Classroom">
          <p className="mt-3">
            The same place has “Share to Google Classroom”, a plain link that opens Classroom with the lesson’s address
            filled in.
          </p>
        </Part>

        <Part id="mistakes" title="Reporting a mistake">
          <p className="mt-3">
            Use “Report a mistake” at the end of the lesson, or the{" "}
            <Link href="/report" prefetch={false} className="underline">
              report page
            </Link>
            . It helps to quote the line you mean.
          </p>
          <p className="mt-3">
            {contactEmail() ? `Questions about using the site with a class go to ${contactEmail()}. ` : null}
            <Link href="/about" prefetch={false} className="underline">
              About
            </Link>{" "}
            says who makes the site and how answers are checked.
          </p>
        </Part>

        {accountsEnabled() ? (
          <Part id="accounts" title="Accounts">
            <p className="mt-3">
              Accounts are optional and free, and they’re only for people 13 and over. A younger student can use every
              page without one, and their progress is saved in that browser. The{" "}
              <Link href="/privacy" prefetch={false} className="underline">
                privacy page
              </Link>{" "}
              lists what gets stored.
            </p>
            <p className="mt-3">
              There are no class accounts, so you can’t see your students’ progress. On a shared computer, whoever uses
              that browser next sees the progress saved in it. It can be deleted on the{" "}
              <Link href="/progress" prefetch={false} className="underline">
                progress page
              </Link>
              .
            </p>
          </Part>
        ) : null}

        <section aria-labelledby="courses" className="mt-(--gap-section) max-w-195">
          <h2 id="courses">What each course covers and needs</h2>
          <nav aria-label="Tracks in this list" className="mt-2 flex flex-wrap gap-x-6">
            {tracks.map((track) => (
              <a key={track.slug} href={`#track-${track.slug}`} className="btn-text">
                {track.title}
              </a>
            ))}
          </nav>
          {tracks.map((track) => (
            <div key={track.slug} className="mt-11">
              <h3 id={`track-${track.slug}`} className="scroll-mt-22 text-t4">
                {track.title}
              </h3>
              <ul className="rows mt-4">
                {track.courses.map((course) => (
                  <li key={course.slug} className="pt-2 pb-4">
                    <h4 className="name">
                      <Link href={`/courses/${course.slug}`} prefetch={false} className="block py-2 underline underline-offset-4">
                        {course.title}
                      </Link>
                    </h4>
                    <p className="small">
                      {course.lessons} lessons, about {course.estimatedHours} hours.{" "}
                      {DIFFICULTY_LABEL[course.difficulty]}.{" "}
                      {course.needs ? `${course.needs}.` : "Needs no earlier course."}
                    </p>
                    <p className="cap mt-1.5">
                      <MathText text={course.description} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
