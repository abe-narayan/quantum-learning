// Server only. Supabase's Send Email hook (Standard Webhooks) and Resend's
// webhook (Svix) sign the same way: HMAC-SHA256 of "id.timestamp.rawBody".
import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_SECONDS = 5 * 60;

export type SignatureHeaders = { id: string | null; timestamp: string | null; signature: string | null };

/** `secret` is "whsec_<base64>", or "v1,whsec_<base64>" as Supabase shows it. */
export function verifySignature(rawBody: string, headers: SignatureHeaders, secret: string, now = Date.now()): boolean {
  const { id, timestamp, signature } = headers;
  const key = Buffer.from(secret.replace(/^(v1,)?whsec_/, ""), "base64");
  if (!id || !timestamp || !signature || key.length === 0) return false;
  if (!(Math.abs(now / 1000 - Number(timestamp)) <= TOLERANCE_SECONDS)) return false;

  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${rawBody}`).digest();
  // Several signatures are sent while a secret is being rotated.
  return signature.split(" ").some((part) => {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) return false;
    const given = Buffer.from(value, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
