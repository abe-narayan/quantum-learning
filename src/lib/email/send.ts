// Server only. The one place that talks to Resend. Logs name the kind of email
// and the status code, never an address, a subject or a body.
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env, siteOrigin } from "@/lib/accounts/config";
import { readUnsubscribeToken } from "./tokens";

export type EmailKind = "signin" | "welcome" | "weekly" | "reviews" | "lessons" | "inactive" | "report";

export type OutgoingEmail = {
  to: string;
  kind: EmailKind;
  subject: string;
  html: string;
  text: string;
  /** The same key for the same message, so that a retry cannot send it twice. */
  idempotencyKey: string;
  unsubscribeToken?: string;
};

/**
 * `rejected` means Resend did not take the message and it may be tried again.
 * `unknown` means it may have gone out, so it is not tried again later.
 * `quota` means nothing more will be accepted today.
 */
export type Delivery = "sent" | "skipped" | "rejected" | "unknown" | "quota";

const RESEND = "https://api.resend.com";
const OUTBOX = [".dev-accounts", "outbox"] as const;

/**
 * Real mail leaves only from the production site. Anywhere else it goes to a
 * file, unless RESEND_API_URL points at the local stand-in.
 */
function sendsForReal(): boolean {
  if (!env.resendApiKey() || !env.emailFrom()) return false;
  if (env.resendApiUrl() !== RESEND) return true;
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === "production";
  return process.env.NODE_ENV === "production";
}

async function toOutbox(email: OutgoingEmail): Promise<Delivery> {
  if (process.env.NODE_ENV === "production") {
    console.error(`email not sent (${email.kind}): sending is not set up`);
    return "skipped";
  }
  const dir = path.join(/* turbopackIgnore: true */ process.cwd(), ...OUTBOX);
  const name = `${email.kind}-${createHash("sha256").update(email.idempotencyKey).digest("hex").slice(0, 12)}`;
  const note = `To: ${email.to}\nSubject: ${email.subject}\n`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${name}.html`), email.html, "utf8");
  await writeFile(path.join(dir, `${name}.txt`), `${note}\n${email.text}`, "utf8");
  return "sent";
}

function body(email: OutgoingEmail) {
  const { unsubscribeToken: token } = email;
  const reader = token ? readUnsubscribeToken(token, env.unsubscribeSecret())?.userId : undefined;
  return JSON.stringify({
    from: env.emailFrom(),
    to: [email.to],
    subject: email.subject,
    html: email.html,
    text: email.text,
    // The webhook reads these back to know whose address bounced.
    tags: [{ name: "kind", value: email.kind }, ...(reader ? [{ name: "reader", value: reader }] : [])],
    ...(token
      ? {
          headers: {
            "List-Unsubscribe": `<${siteOrigin()}/api/email/unsubscribe?t=${encodeURIComponent(token)}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }
      : {}),
  });
}

async function post(email: OutgoingEmail, payload: string): Promise<{ delivery: Delivery; retryAfter?: number }> {
  let response: Response;
  try {
    response = await fetch(`${env.resendApiUrl()}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey()}`,
        "Content-Type": "application/json",
        "User-Agent": "studyquantum-server/1.0",
        "Idempotency-Key": email.idempotencyKey,
      },
      body: payload,
      cache: "no-store",
      // Supabase gives the sign-in hook five seconds in all.
      signal: AbortSignal.timeout(email.kind === "signin" ? 4000 : 8000),
    });
  } catch {
    console.error(`email not confirmed (${email.kind}): no answer`);
    return { delivery: "unknown" };
  }
  if (response.ok) return { delivery: "sent" };

  let name = "";
  try {
    name = String(((await response.json()) as { name?: unknown }).name ?? "");
  } catch {
    // Not JSON; the status says enough.
  }
  // The key was used before with other words: the first send went through.
  if (name === "invalid_idempotent_request") return { delivery: "sent" };
  console.error(`email refused (${email.kind}): ${response.status}`);
  if (name === "daily_quota_exceeded" || name === "monthly_quota_exceeded") return { delivery: "quota" };
  if (response.status === 429) {
    return { delivery: "rejected", retryAfter: Number(response.headers.get("retry-after")) || 1 };
  }
  return { delivery: response.status >= 500 || response.status === 409 ? "unknown" : "rejected" };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** One attempt, and one more at once if it is safe: the key makes a repeat harmless. */
export async function deliver(email: OutgoingEmail): Promise<Delivery> {
  if (!sendsForReal()) return toOutbox(email);
  const payload = body(email);
  const first = await post(email, payload);
  // No second try for sign-in mail: the hook would run out of time.
  if (email.kind === "signin") return first.delivery;
  if (first.retryAfter !== undefined) await sleep(Math.min(first.retryAfter, 5) * 1000);
  else if (first.delivery !== "unknown") return first.delivery;
  return (await post(email, payload)).delivery;
}

export async function sendEmail(email: OutgoingEmail): Promise<"sent" | "skipped" | "failed"> {
  try {
    const delivery = await deliver(email);
    return delivery === "sent" || delivery === "skipped" ? delivery : "failed";
  } catch {
    console.error(`email failed (${email.kind})`);
    return "failed";
  }
}
