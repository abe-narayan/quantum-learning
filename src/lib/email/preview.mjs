/**
 * Writes every email with sample data into .dev-accounts/email (ignored by
 * git), to look at in a browser:
 *
 *   node src/lib/email/preview.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inactiveEmail, lessonsEmail, passwordEmail, reviewsEmail, signInEmail, weeklyEmail, welcomeEmail } from "./templates.ts";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.dev-accounts/email");
const siteUrl = "https://studyquantum.org";
const links = { siteUrl, unsubscribeUrl: `${siteUrl}/email/unsubscribe?t=v1.sample.progress.sample` };
const next = {
  title: "The Schrödinger Equation in Position Space",
  url: `${siteUrl}/lessons/quantum-mechanics/wave-mechanics/the-schrodinger-equation-in-position-space`,
};

const samples = {
  password: passwordEmail({ code: "000000", siteUrl }),
  "sign-in": signInEmail({ code: "000000", link: `${siteUrl}/account/confirm#token_hash=sample`, siteUrl }),
  welcome: welcomeEmail({ ...links, lists: { progress: true, reviews: true, lessons: true }, next }),
  weekly: weeklyEmail({
    ...links,
    week: "December 14 to 20",
    studied: { days: 3, goal: 3, lessons: 2, problems: 5 },
    course: { title: "Wave Mechanics", words: "5 of 12 lessons", fraction: 5 / 12 },
    next,
    reviewsDue: 4,
  }),
  "weekly-progress-hidden": weeklyEmail({
    ...links,
    week: "December 14 to 20",
    studied: null,
    course: null,
    next,
    reviewsDue: 1,
  }),
  reviews: reviewsEmail({ ...links, reviewsDue: 4 }),
  "new-lessons": lessonsEmail({
    ...links,
    items: [
      { title: "Sample lesson", summary: "One sentence about what the new lesson covers.", url: `${siteUrl}/learn` },
      { title: "Sample simulator", summary: "One sentence about what it lets you try.", url: `${siteUrl}/simulators` },
    ],
  }),
  inactive: inactiveEmail({ siteUrl, deletedAfter: "January 25" }),
};

mkdirSync(out, { recursive: true });
for (const [name, email] of Object.entries(samples)) {
  writeFileSync(path.join(out, `${name}.html`), email.html);
  writeFileSync(path.join(out, `${name}.txt`), `Subject: ${email.subject}\n\n${email.text}`);
  const words = email.text.replace(/https?:\/\/\S+/g, "").split(/\s+/).filter((w) => /\w/.test(w)).length;
  console.log(`${name}: ${words} words, ${Buffer.byteLength(email.html)} bytes`);
}
