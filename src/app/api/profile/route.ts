import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";
import { EMAIL_CHOICE_WORDING } from "@/lib/accounts/emailChoices";
import { fail, json } from "@/lib/accounts/http";
import { readJson } from "@/lib/accounts/origin";
import { withReader } from "@/lib/accounts/session";
import {
  readEmailChoices,
  readMe,
  readProfile,
  readProgress,
  writeProgress,
  writeSummary,
} from "@/lib/accounts/store";
import { offsetMinutes } from "@/lib/accounts/summary";
import { db } from "@/lib/accounts/supabase";
import type { EmailPrefs, ProgressEntries } from "@/lib/accounts/types";
import { validateProfile } from "@/lib/accounts/validate";
import { dayOf } from "@/lib/learning/days";
import { changeGoal, DEFAULT_PREFS, PREFS_KEY, type LearningPrefs } from "@/lib/learning/prefs";

/** The reader's preferences with a new weekly goal, stamped so that it wins the next merge. */
function withGoal(entries: ProgressEntries, goal: number, timeZone: string, now: number): LearningPrefs {
  const prefs = (entries[PREFS_KEY] as LearningPrefs | undefined) ?? DEFAULT_PREFS;
  const today = dayOf(now, offsetMinutes(now, timeZone));
  return { ...changeGoal(prefs, goal, today, now), updatedAt: now };
}

/** Time zone, weekly goal and email choices. Answers with `Me`. */
export async function PATCH(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not switched on.");
  return withReader(request, async (session) => {
    const body = await readJson(request, 4096);
    if (body instanceof Response) return body;
    const checked = validateProfile(body);
    if (!checked.ok) return json({ error: checked.error, field: checked.field }, 400);
    const { timeZone, weeklyGoal, emailPrefs, source } = checked.patch;
    // A yes given while no mail can be sent would start sending later, unasked.
    if (emailPrefs && !emailEnabled() && Object.values(emailPrefs).some(Boolean)) {
      return json({ error: "This site doesn’t send email.", field: "emailPrefs" }, 400);
    }

    const profile = await readProfile(session);
    if (!profile) return fail(409, "Your account is not set up yet. Sign out, then sign in again.");
    if (emailPrefs?.lessons && profile.under16) {
      return json({ error: "New lesson emails are not offered on this account.", field: "emailPrefs" }, 400);
    }

    const now = Date.now();
    const stamp = new Date(now).toISOString();
    const reader = db(session.accessToken);

    if (timeZone !== undefined) {
      await reader.update("profiles", { id: `eq.${session.userId}` }, { time_zone: timeZone, updated_at: stamp });
    }

    if (emailPrefs) {
      const stored = new Map((await readEmailChoices(session)).map((row) => [row.list, row.enabled]));
      // Only answers that differ are written, so each row keeps the time it was given.
      const rows = (Object.entries(emailPrefs) as [keyof EmailPrefs, boolean][])
        .filter(([list, enabled]) => stored.get(list) !== enabled)
        .map(([list, enabled]) => ({
          user_id: session.userId,
          list,
          enabled,
          changed_at: stamp,
          wording: EMAIL_CHOICE_WORDING[list],
          source,
        }));
      if (rows.length > 0) await reader.upsert("email_choices", rows, "user_id,list");
    }

    if (timeZone !== undefined || weeklyGoal !== undefined) {
      const zone = timeZone ?? profile.time_zone;
      const entries = await readProgress(session);
      if (weeklyGoal !== undefined) {
        entries[PREFS_KEY] = withGoal(entries, weeklyGoal, zone, now);
        await writeProgress(session, { [PREFS_KEY]: entries[PREFS_KEY] }, now);
      }
      await writeSummary(session, entries, zone, now);
    }

    return json(await readMe(session, now));
  });
}
