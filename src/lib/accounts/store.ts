// Server only. Reads and writes a signed-in reader's rows with their own token,
// so Row Level Security applies to all of it.
import { createHash } from "node:crypto";
import { buildDigest, summaryAt } from "./summary";
import type { Session } from "./session";
import { db } from "./supabase";
import type { EmailPrefs, Me, ProgressEntries } from "./types";

export type Profile = { time_zone: string; under16: boolean; created_at?: string; updated_at?: string };

export type EmailChoiceRow = {
  list: keyof EmailPrefs;
  enabled: boolean;
  changed_at: string;
  wording: string;
  source: string;
};

/** The most rows PostgREST gives in one answer. */
const PAGE = 1000;
const MAX_PAGES = 5;

const mine = (session: Session) => `eq.${session.userId}`;

/** What a browser remembers about whose progress it holds. One way, so it never
 *  gives the id back. */
export const accountMark = (userId: string): string =>
  createHash("sha256").update(`studyquantum-account:${userId}`).digest("base64url").slice(0, 16);

export type ProgressRow = { key: string; value: unknown; updated_at?: string };

export async function readProgressRows(session: Session): Promise<ProgressRow[]> {
  const all: ProgressRow[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const rows = await db(session.accessToken).select<ProgressRow>("progress", {
      select: "key,value,updated_at",
      user_id: mine(session),
      order: "key.asc",
      limit: String(PAGE),
      offset: String(page * PAGE),
    });
    all.push(...rows);
    if (rows.length < PAGE) break;
  }
  return all;
}

export async function readProgress(session: Session): Promise<ProgressEntries> {
  return Object.fromEntries((await readProgressRows(session)).map(({ key, value }) => [key, value]));
}

export async function writeProgress(session: Session, entries: ProgressEntries, now: number): Promise<void> {
  const rows = Object.entries(entries).map(([key, value]) => ({
    user_id: session.userId,
    key,
    value,
    updated_at: new Date(now).toISOString(),
  }));
  if (rows.length > 0) await db(session.accessToken).upsert("progress", rows, "user_id,key");
}

/** Undefined before sign-up has finished: the server creates the row, never this code. */
export async function readProfile(session: Session): Promise<Profile | undefined> {
  const [profile] = await db(session.accessToken).select<Profile>("profiles", {
    select: "time_zone,under16,created_at,updated_at",
    id: mine(session),
  });
  return profile;
}

export function readEmailChoices(session: Session): Promise<EmailChoiceRow[]> {
  return db(session.accessToken).select<EmailChoiceRow>("email_choices", {
    select: "list,enabled,changed_at,wording,source",
    user_id: mine(session),
  });
}

export async function writeSummary(
  session: Session,
  entries: ProgressEntries,
  timeZone: string,
  now: number,
): Promise<void> {
  await db(session.accessToken).upsert(
    "summaries",
    { user_id: session.userId, data: buildDigest(entries, timeZone, now), updated_at: new Date(now).toISOString() },
    "user_id",
  );
}

export async function readMe(session: Session, now: number): Promise<Me> {
  const [profile, entries, choices] = await Promise.all([
    readProfile(session),
    readProgress(session),
    readEmailChoices(session),
  ]);
  const timeZone = profile?.time_zone ?? "UTC";
  const emailPrefs: EmailPrefs = { progress: false, reviews: false, lessons: false };
  for (const { list, enabled } of choices) emailPrefs[list] = enabled;

  return {
    signedIn: true,
    account: accountMark(session.userId),
    email: session.email,
    timeZone,
    emailPrefs,
    providers: session.providers,
    summary: summaryAt(buildDigest(entries, timeZone, now), now),
    createdAt: session.createdAt,
    under16: profile?.under16 ?? true,
  };
}
