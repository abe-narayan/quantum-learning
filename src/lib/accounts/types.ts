/** The same map backup.ts exports: localStorage key without change, value as parsed JSON. */
export type ProgressEntries = Record<string, unknown>;

export type EmailPrefs = {
  progress: boolean; // weekly summary
  reviews: boolean; // problems due for review
  lessons: boolean; // new lessons and changes
};

export type Summary = {
  lessonsDone: number;
  problemsSolved: number;
  reviewsDue: number;
  streak: { current: number; longest: number; activeToday: boolean };
  weekDays: number; // active days this week
  weeklyGoal: number;
  lastActiveDay: string | null; // YYYY-MM-DD in the reader's time zone
  nextLesson: { slug: string; title: string } | null;
};

export type Me =
  | { signedIn: false }
  | {
      signedIn: true;
      /** A one-way mark of the account, never its id. */
      account: string;
      email: string;
      timeZone: string;
      emailPrefs: EmailPrefs;
      providers: string[];
      summary: Summary;
      createdAt: string;
      /** The new-lessons email box is shown only when this is false. */
      under16: boolean;
    };

export type Provider = "google" | "github" | "email";
