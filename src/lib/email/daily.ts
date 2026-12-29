// Server only. The one daily job: retention, the warning before an unused
// account is deleted, and whatever email is due.
import { env, siteOrigin } from "@/lib/accounts/config";
import { emailFacts, type Digest, type EmailFacts } from "@/lib/accounts/summary";
import { adminDb, type Query } from "@/lib/accounts/supabase";
import type { EmailPrefs } from "@/lib/accounts/types";
import { CHANGELOG } from "@/lib/changelog";
import { weekStartOf } from "@/lib/learning/days";
import { lessonMeter } from "@/lib/learning/meter";
import { localDay, planEmail, type LogRow, type Plan } from "./due";
import { ownerEmailIsDue, ownerTotals } from "./owner";
import { deliver, type EmailKind, type OutgoingEmail } from "./send";
import { inactiveEmail, lessonsEmail, ownerEmail, reviewsEmail, weeklyEmail, welcomeEmail } from "./templates";
import { unsubscribeToken, type UnsubscribeList } from "./tokens";

/** Resend's free plan takes 100 a day. The rest are kept for sign-in mail. */
export const DAILY_CAP = 80;
/** Resend's limit is per second; this stays well under it. */
const PAUSE_MS = 250;
/** PostgREST returns no more rows than this at once. */
const PAGE = 1000;
const DAY = 86_400_000;

type Recipient = {
  user_id: string;
  email: string;
  time_zone: string;
  progress: boolean;
  reviews: boolean;
  lessons: boolean;
  summary: Digest | null;
};

export type DailyResult = { sent: number; unsure: number; notSent: number };

async function every<T>(table: string, query: Record<string, string>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const page: Query = { ...query, limit: String(PAGE), offset: String(rows.length) };
    const found = await adminDb().select<T>(table, page);
    rows.push(...found);
    if (found.length < PAGE) return rows;
  }
}

const monthDay = (day: number) =>
  new Date(day * DAY).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric" });

/** "December 14 to 20", or "November 30 to December 6". */
export function weekLabel(monday: number): string {
  const [from, to] = [monthDay(monday), monthDay(monday + 6)];
  const month = from.split(" ")[0];
  return `${from} to ${to.startsWith(`${month} `) ? to.slice(month.length + 1) : to}`;
}

const LIST_OF: Record<Plan["kind"], UnsubscribeList> = {
  welcome: "all",
  weekly: "progress",
  reviews: "reviews",
  lessons: "lessons",
};

function compose(
  reader: Recipient,
  plan: Plan,
  facts: EmailFacts | null,
  timeZone: string,
  now: number,
): OutgoingEmail {
  const siteUrl = siteOrigin();
  const token = unsubscribeToken(reader.user_id, LIST_OF[plan.kind], env.unsubscribeSecret());
  const links = { siteUrl, unsubscribeUrl: `${siteUrl}/email/unsubscribe?t=${encodeURIComponent(token)}` };
  const next = facts?.nextLesson
    ? { title: facts.nextLesson.title, url: `${siteUrl}/lessons/${facts.nextLesson.slug}` }
    : null;
  const course = facts?.course;

  const email =
    plan.kind === "welcome"
      ? welcomeEmail({
          ...links,
          lists: { progress: reader.progress, reviews: reader.reviews, lessons: reader.lessons },
          next,
        })
      : plan.kind === "reviews"
        ? reviewsEmail({ ...links, reviewsDue: facts?.reviewsDue ?? 0 })
        : plan.kind === "lessons"
          ? lessonsEmail({
              ...links,
              items: plan.items.map(({ title, summary, url }) => ({ title, summary, url: `${siteUrl}${url}` })),
            })
          : weeklyEmail({
              ...links,
              week: weekLabel(weekStartOf(localDay(now, timeZone)) - 7),
              studied: facts && !facts.hideProgress ? facts.lastWeek : null,
              course:
                course && course.done > 0 && !facts.hideProgress
                  ? { title: course.title, ...lessonMeter(course.done, course.total, course.finishedAt) }
                  : null,
              next,
              reviewsDue: facts?.reviewsDue ?? 0,
            });

  return {
    ...email,
    to: reader.email,
    kind: plan.kind,
    idempotencyKey: `${plan.kind}/${reader.user_id}/${plan.period}`,
    unsubscribeToken: token,
  };
}

/** A summary this code can read. Anything else counts as never synced. */
function factsOf(summary: Digest | null, now: number): { facts: EmailFacts; timeZone: string } | null {
  if (summary?.v !== 1) return null;
  try {
    return { facts: emailFacts(summary, now), timeZone: summary.timeZone };
  } catch {
    return null;
  }
}

export async function runDaily(now = Date.now(), deadline = Date.now() + 240_000): Promise<DailyResult> {
  const db = adminDb();
  const result: DailyResult = { sent: 0, unsure: 0, notSent: 0 };

  // Also the query that keeps a free database from being paused.
  try {
    await db.rpc("cleanup_old_data", {});
  } catch (error) {
    console.error("retention cleanup failed:", error instanceof Error ? error.message : "unknown error");
  }
  // An email with no way to unsubscribe is not sent.
  if (!env.unsubscribeSecret()) {
    console.error("no email sent: UNSUBSCRIBE_SECRET is not set");
    return result;
  }

  const today = new Date(now).toISOString().slice(0, 10);
  const claimed = await every("email_log", { select: "user_id", claimed_at: `gte.${today}T00:00:00Z` });
  let room = DAILY_CAP - claimed.length;
  let full = false;

  /**
   * Claims the message before sending it, so that a crash or a second run can
   * never send it twice. The claim is given back only when Resend certainly did
   * not take the message.
   */
  async function send(userId: string, kind: EmailKind, period: string, email: () => OutgoingEmail) {
    if (room <= 0 || full || Date.now() > deadline) return;
    const key = { user_id: `eq.${userId}`, kind: `eq.${kind}`, period: `eq.${period}` };
    try {
      const message = email();
      const mine = await db.upsert(
        "email_log",
        { user_id: userId, kind, period, claimed_at: new Date(now).toISOString() },
        "user_id,kind,period",
        { ignoreDuplicates: true },
      );
      if (mine.length === 0) return;
      room--;
      const delivery = await deliver(message);
      if (delivery === "sent") {
        result.sent++;
        await db.update("email_log", key, { sent_at: new Date().toISOString() });
      } else if (delivery === "unknown") {
        result.unsure++;
      } else {
        result.notSent++;
        full = delivery === "quota";
        room++;
        await db.remove("email_log", key);
      }
      await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    } catch (error) {
      console.error(`email job failed (${kind}):`, error instanceof Error ? error.name : "unknown error");
      result.notSent++;
    }
  }

  let inactive: { user_id: string; email: string }[] = [];
  try {
    inactive = await db.rpc<typeof inactive>("inactive_readers", {});
  } catch (error) {
    // The warnings can wait a day; the other emails should still go.
    console.error("could not list unused accounts:", error instanceof Error ? error.message : "unknown error");
  }
  for (const reader of inactive) {
    await send(reader.user_id, "inactive", today.slice(0, 7), () => ({
      ...inactiveEmail({ siteUrl: siteOrigin(), deletedAfter: monthDay(Math.floor(now / DAY) + 30) }),
      to: reader.email,
      kind: "inactive",
      idempotencyKey: `inactive/${reader.user_id}/${today.slice(0, 7)}`,
    }));
  }

  // One page only: at 80 a day the job could not serve more readers than this.
  const recipients = await db.rpc<Recipient[]>("email_recipients", {});
  const choices = await every<{ user_id: string; list: keyof EmailPrefs; changed_at: string }>("email_choices", {
    select: "user_id,list,changed_at",
    enabled: "eq.true",
    order: "user_id,list",
  });
  const turnedOn = new Map(choices.map((c) => [`${c.user_id}|${c.list}`, Date.parse(c.changed_at)]));

  // All of it: the cleanup above keeps only 90 days.
  const rows = await every<{ user_id: string; kind: string; period: string; claimed_at: string }>("email_log", {
    select: "user_id,kind,period,claimed_at",
    order: "claimed_at,user_id,kind,period",
  });
  const logs = new Map<string, LogRow[]>();
  for (const row of rows) {
    const log = logs.get(row.user_id) ?? [];
    log.push({ kind: row.kind, period: row.period, claimedAt: Date.parse(row.claimed_at) });
    logs.set(row.user_id, log);
  }

  for (const reader of recipients) {
    if (room <= 0 || full || Date.now() > deadline) break;
    try {
      const read = factsOf(reader.summary, now);
      const timeZone = read?.timeZone ?? reader.time_zone;
      const lists: Partial<Record<keyof EmailPrefs, number>> = {};
      for (const list of ["progress", "reviews", "lessons"] as const) {
        if (reader[list]) lists[list] = turnedOn.get(`${reader.user_id}|${list}`) ?? 0;
      }
      const facts = read?.facts ?? null;
      const plan = planEmail({ now, timeZone, lists, facts, log: logs.get(reader.user_id) ?? [] }, CHANGELOG);
      if (!plan) continue;
      await send(reader.user_id, plan.kind, plan.period, () => compose(reader, plan, facts, timeZone, now));
    } catch (error) {
      // One damaged record must not stop everyone else's email.
      console.error("email job skipped a reader:", error instanceof Error ? error.name : "unknown error");
    }
  }

  // Last, and on its own, so that it can take nothing from a reader's email.
  const owner = env.reportsToEmail();
  if (owner && room > 0 && !full && Date.now() < deadline) {
    try {
      const totals = ownerTotals(
        await every("profiles", { select: "created_at", order: "id" }),
        await every("summaries", { select: "data", order: "user_id" }),
        new Set(choices.map((choice) => choice.user_id)).size,
        now,
      );
      if (ownerEmailIsDue(totals, now)) {
        const delivery = await deliver({ ...ownerEmail({ siteUrl: siteOrigin(), totals }), to: owner, kind: "report", idempotencyKey: `owner/${today}` });
        if (delivery !== "sent") console.error(`owner email: ${delivery}`);
      }
    } catch (error) {
      console.error("owner email failed:", error instanceof Error ? error.name : "unknown error");
    }
  }

  console.log(`daily email: ${result.sent} sent, ${result.unsure} unsure, ${result.notSent} not sent`);
  return result;
}
