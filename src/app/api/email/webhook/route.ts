import { env } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { turnOff } from "@/lib/email/optOut";
import { verifySignature } from "@/lib/email/webhookSignature";

const MAX_BYTES = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ResendEvent = {
  type?: unknown;
  data?: { bounce?: { type?: unknown }; tags?: unknown };
};

/** The `reader` tag we put on every list email: an object in Resend's webhooks. */
function reader(tags: unknown): string | null {
  const value = Array.isArray(tags)
    ? (tags as { name?: unknown; value?: unknown }[]).find((tag) => tag?.name === "reader")?.value
    : (tags as { reader?: unknown } | null | undefined)?.reader;
  return typeof value === "string" && UUID.test(value) ? value : null;
}

/** A full mailbox or a slow server. Resend's own pages give this kind both names. */
const PASSING: unknown[] = ["Transient", "Temporary"];

/** Resend's webhook. A dead address or a complaint stops every list email to it. */
export async function POST(request: Request): Promise<Response> {
  const secret = env.resendWebhookSecret();
  if (!secret) return fail(404, "Not found.");

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, "Too large.");
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, "Too large.");
  const signed = verifySignature(
    raw,
    {
      id: request.headers.get("svix-id"),
      timestamp: request.headers.get("svix-timestamp"),
      signature: request.headers.get("svix-signature"),
    },
    secret,
  );
  if (!signed) return fail(401, "The signature did not match.");

  let event: ResendEvent;
  try {
    event = JSON.parse(raw) as ResendEvent;
  } catch {
    return fail(400, "That request could not be read.");
  }
  const source =
    event?.type === "email.complained"
      ? "complaint"
      : event?.type === "email.suppressed" ||
          (event?.type === "email.bounced" && !PASSING.includes(event.data?.bounce?.type))
        ? "bounce"
        : null;
  const userId = source && reader(event.data?.tags);
  if (source && userId) {
    try {
      await turnOff(userId, "all", source);
    } catch (error) {
      console.error("webhook could not be saved:", error instanceof Error ? error.message : "unknown error");
      return fail(500, "Not saved.");
    }
  }
  return json({ ok: true });
}
