// Server only. The one reader of the account and email environment variables, so
// that "off when not configured" is decided in a single place. Everything is read
// at call time: tests and the local stand-in set variables after import.
import type { Provider } from "./types";

function read(name: string): string {
  return process.env[name]?.trim() ?? "";
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const env = {
  supabaseUrl: () => trimSlash(read("SUPABASE_URL")),
  publishableKey: () => read("SUPABASE_PUBLISHABLE_KEY"),
  secretKey: () => read("SUPABASE_SECRET_KEY"),
  sendEmailHookSecret: () => read("SEND_EMAIL_HOOK_SECRET"),
  resendApiKey: () => read("RESEND_API_KEY"),
  /** Overridden only by the local stand-in, so that nothing leaves the machine. */
  resendApiUrl: () => trimSlash(read("RESEND_API_URL") || "https://api.resend.com"),
  resendWebhookSecret: () => read("RESEND_WEBHOOK_SECRET"),
  emailFrom: () => read("EMAIL_FROM"),
  reportsToEmail: () => read("REPORTS_TO_EMAIL"),
  unsubscribeSecret: () => read("UNSUBSCRIBE_SECRET"),
  cronSecret: () => read("CRON_SECRET"),
};

export function emailEnabled(): boolean {
  return env.resendApiKey() !== "" && env.emailFrom() !== "";
}

function databaseConfigured(): boolean {
  return env.supabaseUrl() !== "" && env.publishableKey() !== "" && env.secretKey() !== "";
}

const PROVIDERS: readonly Provider[] = ["google", "github", "email"];

/** A parent asking about a child must not have to post in public, so a built
 *  site needs a private contact address before anyone can make an account. */
function contactable(): boolean {
  return process.env.NODE_ENV !== "production" || read("NEXT_PUBLIC_CONTACT_EMAIL") !== "";
}

/**
 * The sign-in choices to show, in the order given by ACCOUNTS_PROVIDERS. Email
 * sign-in is dropped when we cannot send mail, because the code would never
 * arrive.
 */
export function enabledProviders(): Provider[] {
  if (!databaseConfigured() || !contactable()) return [];
  const listed = (read("ACCOUNTS_PROVIDERS") || "email").split(",").map((p) => p.trim().toLowerCase());
  return [...new Set(listed)].filter(
    (p): p is Provider => (PROVIDERS as readonly string[]).includes(p) && (p !== "email" || emailEnabled()),
  );
}

export function accountsEnabled(): boolean {
  return enabledProviders().length > 0;
}

/** Scheme and host of the site, with no trailing slash. */
export function siteOrigin(): string {
  const explicit = read("SITE_URL") || read("NEXT_PUBLIC_SITE_URL");
  if (explicit) return trimSlash(explicit);
  const vercel =
    read("VERCEL_ENV") === "production" ? read("VERCEL_PROJECT_PRODUCTION_URL") : read("VERCEL_URL");
  if (vercel) return `https://${trimSlash(vercel)}`;
  return process.env.NODE_ENV === "production" ? "https://studyquantum.org" : "http://localhost:3000";
}
