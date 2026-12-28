/**
 * What the legal pages say the site keeps and who sees it. The privacy page
 * prints these lists, and src/lib/legal/__tests__/facts.test.ts holds them
 * against the code, so a new storage key or cookie fails a test until it is
 * listed here.
 */

export const ISSUES_URL = "https://github.com/abe-narayan/quantum-learning/issues";

/** The date printed on /privacy, /terms, /accessibility, /licenses and /credits. */
export const UPDATED = { iso: "2026-12-27", text: "December 27, 2026" };

/** An owner setting. No address is written in the code. */
export function contactEmail(): string | null {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;
}

export type Kept = {
  /** The name as the browser lists it. `…` stands for a lesson or problem. */
  name: string;
  what: string;
  lasts: string;
  /** Written only when accounts are on, so /privacy lists it only then. */
  accountsOnly?: boolean;
};

const UNTIL_CLEARED = "Until you clear it";
const UNTIL_TAB_CLOSES = "Until you close the tab";

/** localStorage: stays in this browser, and is copied to an account only if the reader makes one. */
export const LOCAL_KEYS: Kept[] = [
  { name: "studyquantum:theme", what: "Light or dark, if you picked one", lasts: UNTIL_CLEARED },
  { name: "studyquantum:lesson-progress:…", what: "Which lessons you finished, and when", lasts: UNTIL_CLEARED },
  {
    name: "studyquantum:problem-progress:…",
    what: "Your answers to problems, the hints you opened and whether you read the solution",
    lasts: UNTIL_CLEARED,
  },
  { name: "studyquantum:recent", what: "The last five lessons you opened and the section you reached", lasts: UNTIL_CLEARED },
  { name: "studyquantum:study-days", what: "The dates you studied, for your streak", lasts: UNTIL_CLEARED },
  { name: "studyquantum:finished-courses", what: "Which courses and tracks you have finished", lasts: UNTIL_CLEARED },
  { name: "studyquantum:saved:…", what: "Lessons you saved for later, and your notes on them", lasts: UNTIL_CLEARED },
  { name: "studyquantum:why:…", what: "The one-sentence reasons you write during practice", lasts: UNTIL_CLEARED },
  { name: "studyquantum:prefs", what: "Your weekly study goal and whether progress is hidden", lasts: UNTIL_CLEARED },
  {
    name: "studyquantum:persist-requested",
    what: "A note that the site already asked the browser not to delete your progress",
    lasts: UNTIL_CLEARED,
  },
  { name: "studyquantum:account-offer", what: "When you were asked about making an account and how much you had finished then, or that you are not to be asked again", lasts: UNTIL_CLEARED, accountsOnly: true },
  { name: "umami.disabled", what: "That your visits are not to be counted, if you turned that off on this page", lasts: UNTIL_CLEARED },
  { name: "studyquantum:synced", what: "Signed in only: a short fingerprint of what was last synced", lasts: UNTIL_CLEARED, accountsOnly: true },
  {
    name: "studyquantum:synced-account",
    what: "A scrambled mark of the account this browser last synced with, so that two people’s progress isn’t mixed",
    lasts: UNTIL_CLEARED,
    accountsOnly: true,
  },
  {
    name: "studyquantum:check-address",
    what: "After an emailed sign-in link: that you haven’t yet said the address shown is yours. Removed once you answer",
    lasts: UNTIL_CLEARED,
    accountsOnly: true,
  },
  {
    name: "studyquantum:sync-held",
    what: "Signed in only: that your progress isn’t syncing yet, so that lesson pages don’t say it is",
    lasts: UNTIL_CLEARED,
    accountsOnly: true,
  },
];

/** sessionStorage: forgotten when the tab closes. */
export const SESSION_KEYS: Kept[] = [
  { name: "studyquantum:problem-list", what: "Which problem list you came from, so “Next” follows it", lasts: UNTIL_TAB_CLOSES },
  { name: "studyquantum:review-titles", what: "Titles of the problems waiting for review", lasts: UNTIL_TAB_CLOSES },
  { name: "studyquantum:practice-round", what: "Your place in a practice round", lasts: UNTIL_TAB_CLOSES },
  { name: "studyquantum:placement", what: "What you answered on the “Where should I start?” page", lasts: UNTIL_TAB_CLOSES },
  { name: "studyquantum:sync-asked", what: "That this tab has already taken you to the account page to ask about your progress", lasts: UNTIL_TAB_CLOSES, accountsOnly: true },
  { name: "studyquantum:account-deleted", what: "A note to tell you, once, that your account was deleted", lasts: UNTIL_TAB_CLOSES, accountsOnly: true },
];

/** `studyquantum:` strings that name browser events, so nothing is stored under them. */
export const EVENT_NAMES = ["studyquantum:prefs-changed", "studyquantum:saved-changed", "studyquantum:sync-state"];

/** How long "Keep me signed in" lasts, counted from the last visit. */
export const KEEP_SIGNED_IN_DAYS = 60;

/**
 * Cookies, all set only when accounts are on and only for a reader who starts
 * to make or use one. On the live site the sign-in and age cookies the server
 * sets start with `__Host-`, which ties them to this address. `sq_in` does not,
 * and neither does `sq_age_no`, which the page sets itself.
 */
export const COOKIES: Kept[] = [
  {
    name: "sq_age",
    what: "That you passed the age question, and whether you are under 16",
    lasts: "Until you close the browser; it stops working after 1 hour",
  },
  { name: "sq_age_no", what: "That the age answer was under 13, so the question is not asked again", lasts: "Until you close the browser" },
  { name: "sq_pkce", what: "Finishes a sign-in with Google or GitHub safely", lasts: "10 minutes" },
  {
    name: "sq_at",
    what: "Keeps you signed in",
    lasts: `About an hour, then renewed; gone when you close the browser unless you ticked “Keep me signed in”`,
  },
  {
    name: "sq_rt",
    what: "Renews the sign-in",
    lasts: `${KEEP_SIGNED_IN_DAYS} days after your last visit if you ticked “Keep me signed in”, otherwise until you close the browser`,
  },
  {
    name: "sq_in",
    what: "Tells the page you are signed in; it holds only the number 1",
    lasts: "As long as the sign-in",
  },
];

/**
 * What only the owner can confirm, because no code can check it. /privacy
 * leaves each sentence out until it is filled in here.
 */
export const OWNER_CONFIRMS: {
  /** Where the Supabase project's database is, for example "the United States". */
  databaseRegion: string | null;
  /** True once dated copies of the Supabase and Resend data processing terms are kept. */
  transferClauses: boolean;
} = {
  databaseRegion: "the United States",
  transferClauses: false,
};

/** Retention, as supabase/migrations' `cleanup_old_data` carries it out. Bug
 *  reports are also pruned as new ones arrive (src/app/api/report/route.ts). */
export const RETENTION = {
  reportMonths: 12,
  emailLogDays: 90,
  rateLimitHours: 48,
  inactiveAccountMonths: 24,
  inactiveWarningDays: 30,
  /** A sign-up nobody finished: a code never typed in, or a provider sign-up
   *  that skipped the age question. */
  unfinishedSignupDays: 2,
} as const;
