// Server only. The unsubscribe link has to work signed out and for as long as
// the email sits in an inbox, so it carries its own proof and never expires. All
// it can do is turn email off.
import { createHmac, timingSafeEqual } from "node:crypto";

export const UNSUBSCRIBE_LISTS = ["progress", "reviews", "lessons", "all"] as const;
export type UnsubscribeList = (typeof UNSUBSCRIBE_LISTS)[number];

const sign = (body: string, secret: string) =>
  createHmac("sha256", secret).update(`unsubscribe|${body}`).digest("base64url");

export function unsubscribeToken(userId: string, list: UnsubscribeList, secret: string): string {
  if (!secret) throw new Error("UNSUBSCRIBE_SECRET is not set");
  const body = `v1.${userId}.${list}`;
  return `${body}.${sign(body, secret)}`;
}

export function readUnsubscribeToken(
  token: string,
  secret: string,
): { userId: string; list: UnsubscribeList } | null {
  if (!secret || token.length > 200) return null;
  const [version, userId, list, signature, ...rest] = token.split(".");
  if (rest.length > 0 || version !== "v1" || !userId || !signature) return null;
  if (!(UNSUBSCRIBE_LISTS as readonly string[]).includes(list)) return null;
  const expected = Buffer.from(sign(`v1.${userId}.${list}`, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { userId, list: list as UnsubscribeList };
}
