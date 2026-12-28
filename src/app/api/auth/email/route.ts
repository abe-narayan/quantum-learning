import { after } from "next/server";
import { enabledProviders, siteOrigin } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { readJson, rejectCrossSite } from "@/lib/accounts/origin";
import { allow, callerKey, visitorAddress } from "@/lib/accounts/rateLimit";
import { ageAnswer } from "@/lib/accounts/signIn";
import { authApi } from "@/lib/accounts/supabase";
import { emailAddress } from "@/lib/accounts/emailAddress";

/** New email sign-ups the whole site takes in a day. The free mail plan sends
 *  100 a day, shared with returning readers and the weekly email. */
const SIGNUPS_A_DAY = 50;

/**
 * Sends a sign-in code and link. The answer is the same whether or not the
 * address has an account, and it goes out before Supabase is called, so its
 * timing gives nothing away either. An account is created only for a reader who
 * has just answered the age question.
 */
export async function POST(request: Request): Promise<Response> {
  const providers = enabledProviders();
  if (!providers.includes("email")) return fail(404, "Signing in by email is not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const body = await readJson(request, 1024);
  if (body instanceof Response) return body;
  const given = (body ?? {}) as { email?: unknown; new?: unknown; password?: unknown };
  const email = emailAddress(given.email);
  if (!email) return fail(400, "Enter an email address, such as reader@example.com.");

  const age = await ageAnswer(request);
  // This is about the browser's cookie, not the address, so it gives nothing
  // away. Without it a new reader would wait for mail that is never sent.
  if (given.new === true && !age) return fail(403, "Answer the question about when you were born again.");

  const caller = callerKey(request);
  const withinLimits =
    // Room for a class behind one school address. Supabase's own limit on
    // emails is 30 an hour for the whole site (docs/ACCOUNTS_SETUP.md, step 3.7).
    (await allow("code-caller", caller, 30, 3600)) &&
    // The tight limit is per caller too, so that a stranger cannot easily use up
    // another reader's codes.
    (await allow("code-pair", `${email}|${caller}`, 5, 3600)) &&
    (await allow("code-address", email, 20, 3600));
  if (!withinLimits) return fail(429, "Too many codes were asked for from your network or for this address. Wait an hour, then ask again.");

  // Only a request with an age answer can make an account, and so send mail to
  // any address at all. "I already have an account" never makes one, even in a
  // browser that has answered, so a full day does not shut that reader out.
  const creating = given.new === false ? null : age;
  if (creating && !(await allow("signup-all", "all", SIGNUPS_A_DAY, 86_400))) {
    console.error("today's limit on new email sign-ups is used up");
    const others = providers.flatMap((p) => (p === "google" ? ["Google"] : p === "github" ? ["GitHub"] : []));
    const instead = others.length ? `, or continue with ${others.join(" or ")}` : "";
    return fail(429, `New sign-ups by email are full for today. Try again tomorrow${instead}.`);
  }

  const visitor = visitorAddress(request);
  // The password itself stays on the reader's page until the code is typed in.
  // The mail only has to know that a link would lose it (api/hooks/send-email).
  const back = `${siteOrigin()}/account/confirm${given.password === true ? "?for=password" : ""}`;
  const redirectTo = new URLSearchParams({ redirect_to: back });
  after(async () => {
    try {
      const response = await authApi(
        `/otp?${redirectTo}`,
        {
          method: "POST",
          body: JSON.stringify({
            email,
            create_user: !!creating,
            ...(creating ? { data: { under16: creating.under16 } } : {}),
          }),
        },
        visitor,
      );
      // 422 is the ordinary answer for an unknown address with creation off.
      if (!response.ok && response.status !== 422) console.error("sign-in code was not sent:", response.status);
    } catch {
      console.error("sign-in code was not sent: the service could not be reached");
    }
  });
  return json({ ok: true });
}
