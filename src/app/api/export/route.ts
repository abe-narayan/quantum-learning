import { accountsEnabled } from "@/lib/accounts/config";
import { fail } from "@/lib/accounts/http";
import { withReader, type AuthUser } from "@/lib/accounts/session";
import { readEmailChoices, readProfile, readProgressRows } from "@/lib/accounts/store";
import { adminDb, authApi, db } from "@/lib/accounts/supabase";

const ABOUT = [
  "This is what StudyQuantum stores about your account.",
  "account: your email address, how and when you signed in, and what Google or GitHub told the sign-in service about you (providerData and identities).",
  "profile: your time zone, whether you said you are under 16, and when the account was made and last changed.",
  "progress: your lessons, answers, notes, saved lessons, study days and settings, under the names your browser uses for them. progressSavedAt says when each was last saved.",
  "summary: counts and dates worked out from your progress, which our emails are written from.",
  "emailChoices: what is switched on or off, when, and the words you were shown. emailChoiceHistory: every change to them.",
  "emailsSent: the emails we sent or began to send in the last 90 days.",
  "Not in this file: your password, if you set one, which is stored only in a scrambled form; the IP address that each signed-in browser last signed in or renewed its sign-in from, which stays until you sign out there, choose a new password elsewhere or delete your account; bug reports, which are not linked to accounts; and the logs our providers keep.",
];

/** Everything stored about the reader, as a file to keep. */
export async function GET(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not switched on.");
  return withReader(request, async (session) => {
    const own = `eq.${session.userId}`;
    const [signIn, profile, progress, choices, history, summaries, sent] = await Promise.all([
      authApi("/user", { headers: { Authorization: `Bearer ${session.accessToken}` } }),
      readProfile(session),
      readProgressRows(session),
      readEmailChoices(session),
      // Readers have no access to the two logs, so they are read with the secret
      // key, for the signed-in reader's own id only.
      adminDb().select("email_consent_log", { select: "list,enabled,at,wording,source", user_id: own, order: "at.asc" }),
      db(session.accessToken).select<{ data: unknown; updated_at: string }>("summaries", {
        select: "data,updated_at",
        user_id: own,
      }),
      adminDb().select("email_log", { select: "kind,period,claimed_at,sent_at", user_id: own }),
    ]);
    // A file that leaves something out would say it was everything.
    if (!signIn.ok) return fail(503, "We could not gather your data just now. Try again in a minute.");
    const user = (await signIn.json()) as AuthUser;

    const file = {
      about: ABOUT,
      exportedAt: new Date().toISOString(),
      account: {
        email: session.email,
        createdAt: session.createdAt,
        lastSignInAt: user.last_sign_in_at ?? null,
        signInWith: session.providers,
        providerData: user.user_metadata ?? {},
        identities: (user.identities ?? []).map((identity) => ({
          provider: identity.provider,
          providerAccountId: identity.id,
          createdAt: identity.created_at,
          lastSignInAt: identity.last_sign_in_at,
          data: identity.identity_data,
        })),
      },
      profile: profile
        ? {
            timeZone: profile.time_zone,
            under16: profile.under16,
            createdAt: profile.created_at,
            updatedAt: profile.updated_at,
          }
        : null,
      emailChoices: choices,
      emailChoiceHistory: history,
      emailsSent: sent,
      summary: summaries[0] ?? null,
      progress: Object.fromEntries(progress.map(({ key, value }) => [key, value])),
      progressSavedAt: Object.fromEntries(progress.map((row) => [row.key, row.updated_at])),
    };
    return new Response(JSON.stringify(file, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="studyquantum-my-data.json"',
      },
    });
  });
}
