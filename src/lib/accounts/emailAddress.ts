/**
 * The address in the form it is stored and compared in, or null. Deliberately
 * loose: the code we mail to it is the real check.
 */
export function emailAddress(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) ? email : null;
}
