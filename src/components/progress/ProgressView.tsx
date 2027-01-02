"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AccountInvite, INVITE_WORDS } from "@/components/account/AccountOffer";
import { getCourseHref } from "@/components/curriculum/courseHref";
import type { RowLesson } from "@/components/curriculum/CourseRow";
import { DoneMark } from "@/components/curriculum/readingPosition";
import { SideRail } from "@/components/curriculum/SideList";
import { useInApp } from "@/lib/inApp";
import { downloadFile } from "@/lib/learning/download";
import { reminderStart, reviewReminderIcs } from "@/lib/learning/ics";
import { lessonMeter, recordFinished } from "@/lib/learning/meter";
import { computeStreak, count, isBack, lastWeekSentence, weekSentence, type Streak } from "@/lib/learning/streak";
import { useLearningSnapshot, type LearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { START_LEARNING_HREF } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { DeviceData } from "./DeviceData";
import { GoalSelect } from "./GoalSelect";
import { Meter } from "./Meter";
import { offeredLesson, readingState, useLastVisit, WELCOME_REVIEWS } from "./reading";
import { WeekDots } from "./WeekDots";

export type ProgressCourse = {
  slug: string;
  title: string;
  lessons: RowLesson[];
  /** Its problem slugs, space separated. */
  problems: string;
};

export type ProgressTrack = { slug: string; title: string; href: string; courses: ProgressCourse[] };

const WEEK = { href: "#week", title: "This week" };
const COURSES_AND_DATA = [
  { href: "#courses", title: "Courses" },
  { href: "#data", title: "Your data" },
];
const SECTIONS = [WEEK, { href: "#next", title: "Next" }, ...COURSES_AND_DATA];
/** After a week away the way back in comes first. */
const BACK_SECTIONS = [{ href: "#next", title: "Welcome back" }, WEEK, ...COURSES_AND_DATA];

export function ProgressView({
  head,
  tracks,
  otherProblems,
  reviewUrl,
  accounts,
  emails,
}: {
  /** The page's title block, rendered on the server. */
  head: ReactNode;
  /** In reading order. */
  tracks: ProgressTrack[];
  /** Problem slugs that belong to no course, space separated. */
  otherProblems: string;
  /** Absolute /review link for the calendar file. */
  reviewUrl: string;
  /** Whether this build has accounts, and can send email. */
  accounts: boolean;
  emails: boolean;
}) {
  const snapshot = useLearningSnapshot();
  const last = useLastVisit();
  const lessons = tracks.flatMap((track) => track.courses).flatMap((course) => course.lessons);
  /** For a reader who has finished nothing yet: the lesson they left part way. */
  const open = offeredLesson(lessons, { completed: new Set() }, last);
  const full = snapshot?.hasProgress && !snapshot.prefs.hideProgress;
  const back = full && isBack(computeStreak(snapshot.studyDays, snapshot.today, snapshot.prefs), snapshot.today);

  return (
    <>
      {full ? <SideRail heading="On this page" items={back ? BACK_SECTIONS : SECTIONS} /> : null}
      <div>
        {head}
        {!snapshot ? (
          // A screen's height, so that the footer does not paint here and then jump.
          <div className="min-h-screen">
            <p className="small mt-11">Reading your progress from this browser.</p>
          </div>
        ) : (
          <>
            {full ? (
              <Sections
                snapshot={snapshot}
                tracks={tracks}
                otherProblems={otherProblems}
                reviewUrl={reviewUrl}
                invite={accounts ? INVITE_WORDS.progress(emails) : null}
              />
            ) : snapshot.prefs.hideProgress ? (
              <p className="mt-11 max-w-measure font-serif text-t3">
                Streaks and progress are hidden. Your work is still saved, and unchecking the box below brings them back.
              </p>
            ) : (
              <div className="mt-11">
                <h2>Nothing here yet</h2>
                <p className="mt-3.5 max-w-measure font-serif text-t3">
                  Finish a lesson or answer a problem, and your week and your courses show up here.
                </p>
                <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-1">
                  <Link href={open?.href ?? START_LEARNING_HREF} className="btn">
                    {open ? `${open.label}: ${open.lesson.title}` : "Start learning"}
                  </Link>
                  <Link href="/learn" className="btn-text">
                    Browse the courses
                  </Link>
                </p>
                <GoalSelect snapshot={snapshot} />
              </div>
            )}
            <DeviceData snapshot={snapshot} />
          </>
        )}
      </div>
    </>
  );
}

function Sections({
  snapshot,
  tracks,
  otherProblems,
  reviewUrl,
  invite,
}: {
  snapshot: LearningSnapshot;
  tracks: ProgressTrack[];
  otherProblems: string;
  reviewUrl: string;
  invite: string | null;
}) {
  const courses = tracks.flatMap((track) => track.courses);
  const lessons = courses.flatMap((course) => course.lessons);
  const problemSlugs = [...courses.map((course) => course.problems), otherProblems].join(" ");
  const state = readingState(snapshot, lessons, problemSlugs);
  const offered = offeredLesson(lessons, state, useLastVisit());
  const week = <Week key="week" snapshot={snapshot} streak={state.streak} />;
  const next = (
    <Next key="next" snapshot={snapshot} state={state} offered={offered} lessons={lessons} reviewUrl={reviewUrl} />
  );

  return (
    <>
      {state.back ? [next, week] : [week, next]}
      {invite ? <AccountInvite words={invite} next="/progress" className="mt-11" /> : null}
      <Courses snapshot={snapshot} completed={state.completed} tracks={tracks} />
    </>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3">
      <dt>{term}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function Week({ snapshot, streak }: { snapshot: LearningSnapshot; streak: Streak }) {
  const sentence = weekSentence(streak);
  const lastWeek = lastWeekSentence(streak);

  return (
    <section id="week" aria-labelledby="week-heading" className="mt-15 max-w-195 max-[700px]:mt-9">
      <h2 id="week-heading">This week</h2>
      <div className="mt-6 grid gap-x-14 gap-y-7 min-[701px]:grid-cols-[19rem_minmax(0,1fr)]">
        <div>
          <WeekDots week={streak.week} today={snapshot.today} />
          {sentence ? <p className="mt-4 text-t3">{sentence}</p> : null}
          {/* In a first week the chosen goal is the one in force, so a lower one means a late start. */}
          {streak.firstWeek && streak.goal < snapshot.prefs.weeklyGoalDays ? (
            <p className="small mt-1">You started late in the week, so this one needs {count(streak.goal, "day")}.</p>
          ) : null}
          {lastWeek ? <p className="small mt-1">{lastWeek}</p> : null}
          {streak.daysInARow > 1 ? <p className="small mt-1">{streak.daysInARow} days in a row.</p> : null}
        </div>
        <dl className="rows self-start">
          {streak.current > 0 ? (
            <>
              <Fact term="Weeks in a row" value={String(streak.current)} />
              <Fact term="Rest weeks saved" value={String(streak.restWeeks)} />
            </>
          ) : null}
          {streak.longest > streak.current ? (
            <Fact term="Longest run" value={count(streak.longest, "week")} />
          ) : null}
          <Fact term="Study days in all" value={String(streak.totalDays)} />
        </dl>
      </div>
      <p className="cap mt-6">
        A day counts when you finish a lesson or answer a problem. A rest week covers a week that falls short of your
        goal. You start with one. Each time you have met your goal in 4 more weeks you get another, and you can save up
        to 2.
      </p>
      <GoalSelect snapshot={snapshot} />
    </section>
  );
}

function Next({
  snapshot,
  state: { back, due, upcoming, completed },
  offered,
  lessons,
  reviewUrl,
}: {
  snapshot: LearningSnapshot;
  state: ReturnType<typeof readingState<RowLesson>>;
  offered: ReturnType<typeof offeredLesson<RowLesson>>;
  lessons: RowLesson[];
  reviewUrl: string;
}) {
  const [saved, setSaved] = useState(false);
  const inApp = useInApp();

  function addReminder() {
    const now = new Date();
    let latest: { title: string; at: number } | undefined;
    for (const lesson of lessons) {
      const at = snapshot.lessons.get(lesson.slug)?.completedAt;
      if (completed.has(lesson.slug) && at && at > (latest?.at ?? 0)) latest = { title: lesson.title, at };
    }
    const file = reviewReminderIcs({ start: reminderStart(now), minutes: 15, lessonTitle: latest?.title, reviewUrl, now });
    downloadFile("studyquantum-review.ics", file, "text/calendar");
    setSaved(true);
  }

  return (
    <section id="next" aria-labelledby="next-heading" className="mt-(--gap-section) max-w-195">
      <h2 id="next-heading">{back ? "Welcome back" : "Next"}</h2>
      {back ? (
        <p className="mt-3.5 max-w-measure font-serif text-t3">
          {due > 0 ? "A few reviews and one lesson make a good first day." : "One lesson makes a good first day."}
        </p>
      ) : null}
      <ul className="rows mt-5">
        {back && due > 0 ? (
          <NextRow href="/review" title={count(Math.min(due, WELCOME_REVIEWS), "review")} meta="From your review list" />
        ) : null}
        {offered ? (
          <NextRow
            href={offered.href}
            title={`${offered.label}: ${offered.lesson.title}`}
            meta={`${offered.lesson.minutes} min`}
          />
        ) : (
          <li className="py-4">You’ve finished all {lessons.length} lessons.</li>
        )}
        {back ? null : due > 0 ? (
          <NextRow href="/review" title={`${count(due, "problem")} due for review`} />
        ) : upcoming > 0 ? (
          <NextRow href="/review" title="Nothing due for review today" meta={`${count(upcoming, "problem")} coming up`} />
        ) : null}
      </ul>
      {/* An app's own browser often ignores a download. */}
      {inApp ? null : (
        <>
          <button type="button" onClick={addReminder} className="btn-text mt-3">
            Add a review reminder to your calendar
          </button>
          <p role="status" className="small min-h-6">
            {saved ? "Downloaded. Open the file to add a 15-minute review two days from now." : ""}
          </p>
        </>
      )}
    </section>
  );
}

function NextRow({ href, title, meta }: { href: string; title: string; meta?: string }) {
  return (
    <li>
      <Link
        href={href}
        className="grid items-baseline gap-x-6 gap-y-1 py-4 no-underline min-[701px]:grid-cols-[minmax(0,1fr)_auto]"
      >
        <span className="name">{title}</span>
        {meta ? <span className="small">{meta}</span> : null}
      </Link>
    </li>
  );
}

function Courses({
  snapshot,
  completed,
  tracks,
}: {
  snapshot: LearningSnapshot;
  completed: ReadonlySet<string>;
  tracks: ProgressTrack[];
}) {
  const { problems, finished } = snapshot;
  const solvedIn = (slugs: string) => slugs.split(" ").filter((slug) => problems.get(slug)?.solved).length;
  const rows = tracks.map((track) => {
    const courses = track.courses.map((course) => ({
      ...course,
      done: course.lessons.filter((lesson) => completed.has(lesson.slug)).length,
      solved: solvedIn(course.problems),
    }));
    const lessons = courses.flatMap((course) => course.lessons);
    const done = courses.reduce((sum, course) => sum + course.done, 0);
    const solved = courses.reduce((sum, course) => sum + course.solved, 0);
    return { ...track, courses, lessons, done, solved };
  });

  useEffect(() => {
    const groups = tracks.flatMap((track) => [
      { slug: track.slug, lessons: track.courses.flatMap((course) => course.lessons) },
      ...track.courses,
    ]);
    recordFinished(groups, completed);
  }, [tracks, completed]);

  return (
    <section id="courses" aria-labelledby="courses-heading" className="mt-(--gap-section) max-w-195">
      <h2 id="courses-heading">Courses</h2>
      <p className="mt-3.5 font-serif text-t3">
        {count(completed.size, "lesson")} completed, {count(solvedIn([...problems.keys()].join(" ")), "problem")} solved.
      </p>
      <div className="@container mt-5">
        <ul className="rows">
          {rows.map((track) => (
            <li key={track.slug}>
              <MeterRow
                href={track.href}
                title={track.title}
                done={track.done}
                total={track.lessons.length}
                finishedAt={finished[track.slug]}
                solved={track.solved}
                track
              />
              {/* A track not yet started is one line; its courses are a click away. */}
              {track.done > 0 || track.solved > 0 ? (
                <ul className="pb-2">
                  {track.courses.map((course) => (
                    <li key={course.slug} className="border-t border-rule">
                      <MeterRow
                        href={getCourseHref(course.slug)}
                        title={course.title}
                        done={course.done}
                        total={course.lessons.length}
                        finishedAt={finished[course.slug]}
                        solved={course.solved}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MeterRow({
  href,
  title,
  done,
  total,
  finishedAt,
  solved,
  track,
}: {
  href: string;
  title: string;
  done: number;
  total: number;
  finishedAt?: number;
  solved: number;
  track?: boolean;
}) {
  const { words, fraction } = lessonMeter(done, total, finishedAt);
  return (
    <Link
      href={href}
      className={cn(
        "group grid gap-x-6 gap-y-1.5 py-3.5 no-underline @min-[38rem]:grid-cols-[minmax(0,1fr)_9rem_13rem] @min-[38rem]:items-baseline",
        // Stacked, the indent is what sets a course under its track.
        !track && "@max-[38rem]:pl-4"
      )}
    >
      <span className={track ? "name group-hover:underline" : "group-hover:underline @min-[38rem]:pl-6"}>{title}</span>
      {fraction > 0 ? (
        <span className="w-full max-w-56 self-center">
          <Meter fraction={fraction} />
        </span>
      ) : (
        <span className="@max-[38rem]:hidden" />
      )}
      <span className="small">
        <span className="flex items-baseline gap-2">
          {fraction === 1 ? <DoneMark /> : null}
          {words}
        </span>
        {solved > 0 ? <span className="block">{count(solved, "problem")} solved</span> : null}
      </span>
    </Link>
  );
}
