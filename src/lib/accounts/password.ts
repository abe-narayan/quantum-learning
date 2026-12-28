// Safe to import in the browser: the form and the routes apply the same rule.

export const PASSWORD_MIN = 10;

/** Supabase hashes with bcrypt, which reads no more than this. */
const PASSWORD_MAX_BYTES = 72;

/** One key held down, a run of digits or letters, or the first words anyone tries. */
const EASY =
  /^(?:(.)\1*|0?1234567890?\d*|abcdefghij[a-z]*|\W*(?:password|passw0rd|qwerty(?:uiop)?|iloveyou|letmein|welcome|studyquantum)+[\d\W]*)$/i;

/** Two keyboards can send the same accented letter as different characters. */
export const normalPassword = (typed: string) => typed.normalize("NFC");

/** What is wrong with a new password, as a sentence to show, or null. */
export function passwordProblem(typed: string, email: string): string | null {
  const password = normalPassword(typed);
  // Characters as Supabase counts them, not JavaScript's halves of an emoji.
  if ([...password].length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return "That is too long. Use fewer characters.";
  const plain = password.trim().toLowerCase();
  const address = email.trim().toLowerCase();
  const name = address.split("@")[0];
  const nameOnly = name !== "" && plain.startsWith(name) && /^[\d\W]*$/.test(plain.slice(name.length));
  if (!plain || EASY.test(plain) || plain === address || nameOnly) {
    return "That one is easy to guess. Try a few words together.";
  }
  return null;
}
