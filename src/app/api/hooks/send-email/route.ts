import { createHash } from "node:crypto";
import { env, siteOrigin } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { sendEmail } from "@/lib/email/send";
import { passwordEmail, signInEmail } from "@/lib/email/templates";
import { verifySignature } from "@/lib/email/webhookSignature";

/** Supabase's limit on what it sends a hook is 20 KB. */
const MAX_BYTES = 32 * 1024;

/** Sign-in by email is all the site asks Supabase for: new and returning readers. */
const SIGN_IN = ["signup", "magiclink", "email"];

type Payload = {
  user?: { email?: unknown };
  email_data?: { token?: unknown; token_hash?: unknown; email_action_type?: unknown; redirect_to?: unknown };
};

/** The reader chose a password and is waiting to type the code beside it. A link
 *  would sign them in somewhere the password is not (api/auth/email). */
function forPassword(redirectTo: unknown): boolean {
  return typeof redirectTo === "string" && URL.canParse(redirectTo) && new URL(redirectTo).searchParams.get("for") === "password";
}

/**
 * Supabase's Send Email hook. It hands over the code, and we send it in our own
 * words. The signature is the only proof the caller is Supabase.
 */
export async function POST(request: Request): Promise<Response> {
  const secret = env.sendEmailHookSecret();
  if (!secret) return fail(404, "Not found.");

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, "Too large.");
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, "Too large.");
  const signed = verifySignature(
    raw,
    {
      id: request.headers.get("webhook-id"),
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
    secret,
  );
  if (!signed) return fail(401, "The signature did not match.");

  let payload: Payload;
  try {
    payload = JSON.parse(raw) as Payload;
  } catch {
    return fail(400, "That request could not be read.");
  }
  const to = payload?.user?.email;
  const { token, token_hash: hash, email_action_type: type, redirect_to: back } = payload?.email_data ?? {};
  if (typeof to !== "string" || typeof token !== "string" || typeof hash !== "string" || !to || !token || !hash) {
    return fail(400, "The request is missing the address or the code.");
  }
  if (typeof type !== "string" || !SIGN_IN.includes(type)) return fail(400, "This kind of email is not sent.");

  const siteUrl = siteOrigin();
  const delivery = await sendEmail({
    to,
    kind: "signin",
    // After a #, which a browser never sends, so the token stays out of server logs.
    ...(forPassword(back)
      ? passwordEmail({ code: token, siteUrl })
      : signInEmail({ code: token, link: `${siteUrl}/account/confirm#token_hash=${encodeURIComponent(hash)}`, siteUrl })),
    idempotencyKey: `signin/${createHash("sha256").update(hash).digest("hex")}`,
  });
  return delivery === "sent" ? json({}) : fail(500, "The email could not be sent.");
}
