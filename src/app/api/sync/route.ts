import { accountsEnabled } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { mergeProgress } from "@/lib/accounts/merge";
import { readJson } from "@/lib/accounts/origin";
import { allow } from "@/lib/accounts/rateLimit";
import { withReader } from "@/lib/accounts/session";
import { accountMark, readProfile, readProgress, writeProgress, writeSummary } from "@/lib/accounts/store";
import { db } from "@/lib/accounts/supabase";
import { MAX_SYNC_BYTES, validateSync } from "@/lib/accounts/validate";

/**
 * Merges the browser's progress into the stored copy and answers with the
 * result. The join can be repeated in any order, so a sync that loses a race
 * with another device is put right by the next one.
 */
export async function POST(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not switched on.");
  return withReader(request, async (session) => {
    if (!(await allow("sync", session.userId, 120, 600))) {
      return fail(429, "Too many saves in a short time. Your work is safe in this browser and will sync later.");
    }
    const body = await readJson(request, MAX_SYNC_BYTES);
    if (body instanceof Response) return body;
    const now = Date.now();
    const input = validateSync(body, now);
    if (!input.ok) return fail(400, input.error);
    // On a shared computer the browser may still hold another reader's work. It
    // is joined to this account only when the reader has said so, and then the
    // browser stops sending the old mark.
    const holds = (body as { holds?: unknown }).holds;
    const account = accountMark(session.userId);
    if (typeof holds === "string" && holds !== account) {
      return fail(409, "This browser holds progress from another account.");
    }

    const [stored, profile] = await Promise.all([readProgress(session), readProfile(session)]);
    const merged = mergeProgress(stored, input.entries);
    // Both sides are rebuilt by the same code, so equal records print the same.
    const before = mergeProgress(stored, {});
    const changed = Object.entries(merged).filter(
      ([key, value]) => JSON.stringify(before[key]) !== JSON.stringify(value),
    );
    await writeProgress(session, Object.fromEntries(changed), now);

    let timeZone = profile?.time_zone ?? input.timeZone ?? "UTC";
    // "UTC" is the default of a new account. A zone already set, perhaps by the
    // reader in settings, is left alone.
    if (profile?.time_zone === "UTC" && input.timeZone && input.timeZone !== "UTC") {
      timeZone = input.timeZone;
      await db(session.accessToken).update(
        "profiles",
        { id: `eq.${session.userId}` },
        { time_zone: timeZone, updated_at: new Date(now).toISOString() },
      );
    }
    await writeSummary(session, merged, timeZone, now);

    return json({ entries: merged, account });
  });
}
