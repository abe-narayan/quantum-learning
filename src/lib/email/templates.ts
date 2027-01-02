/**
 * Every email the site sends, as HTML and plain text.
 *
 * No imports: preview.mjs loads this file with Node alone.
 *
 * Mail clients are not browsers. Tables, inline styles and system fonts only,
 * no image and no tracking. The <style> block carries dark mode for Apple Mail
 * and, through [data-ogsc], for Outlook; Gmail recolors on its own.
 */

export type Email = { subject: string; html: string; text: string };

export type FooterLinks = { siteUrl: string; unsubscribeUrl: string };

export type Lesson = { title: string; url: string };

const SANS = "Arial,Helvetica,sans-serif";
const SERIF = "'STIX Two Text',Georgia,'Times New Roman',serif";

const LIGHT = { page: "#e2e8eb", panel: "#ffffff", ink: "#13233f", ink2: "#465670", rule: "#b4c0c9" };
const DARK = { page: "#0c1626", panel: "#152238", ink: "#e6ecf2", ink2: "#a3b1c4", rule: "#34455f" };

function darkRules(scope: string): string {
  const rule = (name: string, body: string) => `${scope} .${name}{${body}}`;
  return [
    rule("pg", `background-color:${DARK.page}!important`),
    rule("pn", `background-color:${DARK.panel}!important`),
    rule("ink", `color:${DARK.ink}!important`),
    rule("ink2", `color:${DARK.ink2}!important`),
    rule("rl", `border-color:${DARK.rule}!important`),
    rule("track", `background-color:${DARK.rule}!important`),
    rule("fill", `background-color:${DARK.ink}!important`),
    rule("btn", `background-color:${DARK.ink}!important`),
    rule("btn-t", `color:${DARK.page}!important`),
  ].join("");
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** One piece of a message, in both of its forms. */
type Block = { html: string; text: string };

/** Curly apostrophes, as on the site. */
const curl = (words: string) => words.replace(/(\p{L})'/gu, "$1’");

const p = (words: string): Block => {
  const text = curl(words);
  return {
    html: `<p class="ink" style="margin:0 0 16px;font:18px/1.5 ${SERIF};color:${LIGHT.ink}">${escapeHtml(text)}</p>`,
    text,
  };
};

const link = (url: string, words: string, size = 16) =>
  `<a class="ink" href="${escapeHtml(url)}" style="color:${LIGHT.ink};text-decoration:underline;font-size:${size}px">${escapeHtml(curl(words))}</a>`;

/** A quiet line under a heading, such as the dates it covers. */
const under = (text: string): Block => ({
  html: `<p class="ink2" style="margin:-12px 0 20px;font:16px/1.4 ${SANS};color:${LIGHT.ink2}">${escapeHtml(text)}</p>`,
  text,
});

const linkLine = (lead: string, words: string, url: string): Block => ({
  html: `<p class="ink" style="margin:0 0 16px;font:18px/1.5 ${SERIF};color:${LIGHT.ink}">${escapeHtml(lead)} <span style="white-space:nowrap">${link(url, words, 18)}</span></p>`,
  text: `${lead} ${curl(words)}: ${url}`,
});

const button = (words: string, url: string): Block => ({
  html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td class="btn" bgcolor="${LIGHT.ink}" style="border-radius:3px;background-color:${LIGHT.ink};mso-padding-alt:14px 22px"><a class="btn-t" href="${escapeHtml(url)}" style="display:inline-block;padding:14px 22px;font:bold 17px/20px ${SANS};color:${LIGHT.page};text-decoration:none">${escapeHtml(words)}</a></td></tr></table>`,
  text: `${words}: ${url}`,
});

/** The one white thing: something the reader types in somewhere else. */
const codePanel = (code: string): Block => ({
  html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px"><tr><td class="pn ink" bgcolor="${LIGHT.panel}" style="background-color:${LIGHT.panel};padding:16px 24px;font:bold 32px/40px Consolas,'Courier New',monospace;letter-spacing:6px;color:${LIGHT.ink}">${escapeHtml(code)}</td></tr></table>`,
  text: `    ${code}`,
});

type Row = { label: string; value: string; fraction?: number };

function meter(fraction: number): string {
  const done = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
  const cell = (name: string, color: string, width: number) =>
    width > 0
      ? `<td class="${name}" width="${width}%" bgcolor="${color}" style="width:${width}%;height:4px;line-height:4px;font-size:0;background-color:${color}">&nbsp;</td>`
      : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px"><tr>${cell("fill", LIGHT.ink, done)}${cell("track", LIGHT.rule, 100 - done)}</tr></table>`;
}

/** Ruled rows, as the site lists things. */
const rows = (given: readonly Row[]): Block => {
  const items = given.map((row) => ({ ...row, label: curl(row.label), value: curl(row.value) }));
  return {
    html:`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="rl" style="margin:0 0 24px;border-top:1px solid ${LIGHT.rule}">${items
    .map(
      ({ label, value, fraction }) =>
        `<tr><td class="rl" style="padding:12px 0;border-bottom:1px solid ${LIGHT.rule}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="ink2" valign="top" style="padding-right:12px;font:16px/1.4 ${SANS};color:${LIGHT.ink2}">${escapeHtml(label)}</td><td class="ink" valign="top" align="right" style="font:bold 16px/1.4 ${SANS};color:${LIGHT.ink}">${escapeHtml(value)}</td></tr></table>${fraction === undefined ? "" : meter(fraction)}</td></tr>`,
    )
    .join("")}</table>`,
    text: items.map(({ label, value }) => `${label}: ${value}`).join("\n"),
  };
};

function layout(input: {
  subject: string;
  heading: string;
  blocks: readonly Block[];
  reason: string;
  footer: readonly [words: string, url: string][];
}): Email {
  const { subject, heading, blocks, reason, footer } = input;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(subject)}</title>
<style>:root{color-scheme:light dark}@media (prefers-color-scheme:dark){${darkRules("")}}${darkRules("[data-ogsc]")}</style>
</head>
<body class="pg" style="margin:0;padding:0;background-color:${LIGHT.page}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="pg" bgcolor="${LIGHT.page}" style="background-color:${LIGHT.page}"><tr><td align="center">
<!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px"><tr><td align="left" style="padding:24px 20px 32px;text-align:left">
<p class="ink rl" style="margin:0 0 28px;padding:0 0 12px;border-bottom:2px solid ${LIGHT.ink};font:bold 18px/1.3 ${SANS};color:${LIGHT.ink}">StudyQuantum</p>
<h1 class="ink" style="margin:0 0 20px;font:bold 26px/1.25 ${SANS};color:${LIGHT.ink}">${escapeHtml(heading)}</h1>
${blocks.map((block) => block.html).join("\n")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:32px"><tr><td class="rl ink2" style="border-top:1px solid ${LIGHT.rule};padding-top:16px;font:14px/1.5 ${SANS};color:${LIGHT.ink2}">
<p class="ink2" style="margin:0 0 8px;color:${LIGHT.ink2}">${escapeHtml(reason)}</p>
<p style="margin:0">${footer.map(([words, url]) => `<span style="display:inline-block;margin-right:18px;padding:6px 0">${link(url, words, 14)}</span>`).join(" ")}</p>
</td></tr></table>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
`;
  const text = [
    heading,
    ...blocks.map((block) => block.text),
    ["--", reason, ...footer.map(([words, url]) => `${words}: ${url}`)].join("\n"),
  ].join("\n\n");
  return { subject, html, text: `${text}\n` };
}

const listFooter = ({ siteUrl, unsubscribeUrl }: FooterLinks): [string, string][] => [
  ["Unsubscribe", unsubscribeUrl],
  ["Email settings", `${siteUrl}/account`],
  ["Privacy", `${siteUrl}/privacy`],
];

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** The code and the link are good for as long as Supabase keeps them, one hour by default. */
export function signInEmail(input: { code: string; link: string; siteUrl: string }): Email {
  return layout({
    subject: "Your StudyQuantum sign-in code",
    heading: "Sign in",
    blocks: [
      p("Enter this code on the sign-in page."),
      codePanel(input.code),
      p("Or use the button. It opens a page where you confirm that it's you."),
      button("Sign in to StudyQuantum", input.link),
      p("The code and the button work for one hour. If you didn't ask for them, you can ignore this email."),
    ],
    reason: "This was sent because your address was entered on the StudyQuantum sign-in page.",
    footer: [["Privacy", `${input.siteUrl}/privacy`]],
  });
}

/** For a new account with a password, and for a new password on an old one. The
 *  password is on the page that asked, so there is only a code and no button. */
export function passwordEmail(input: { code: string; siteUrl: string }): Email {
  return layout({
    subject: "Your StudyQuantum code",
    heading: "Finish setting your password",
    blocks: [
      p("Go back to the page where you chose your password and enter this code there."),
      codePanel(input.code),
      p("The code works for one hour. Your password isn't saved until you enter it."),
      linkLine("If that page is gone, choose your password again on", "your account page", `${input.siteUrl}/account`),
      p("If you didn't ask for this, you can ignore this email and nothing will change. Don't give the code to anyone."),
    ],
    reason: "This was sent because your address was entered with a new password on the StudyQuantum account page.",
    footer: [["Privacy", `${input.siteUrl}/privacy`]],
  });
}

export function welcomeEmail(
  input: FooterLinks & {
    lists: { progress: boolean; reviews: boolean; lessons: boolean };
    next: Lesson | null;
  },
): Email {
  const chosen = [
    input.lists.progress && { label: "Weekly progress", value: "Mondays" },
    input.lists.reviews && { label: "Review reminder", value: "Thursdays, if problems are due and your weekly goal isn't met" },
    input.lists.lessons && { label: "New lessons", value: "At most once a month" },
  ].filter((row): row is Row => Boolean(row));
  return layout({
    subject: "Your StudyQuantum emails are on",
    heading: "Your emails are on",
    blocks: [
      p("These are the emails you turned on."),
      rows(chosen),
      ...(input.next
        ? [p(`Your next lesson: ${input.next.title}`), button("Open the lesson", input.next.url)]
        : [button("Open StudyQuantum", `${input.siteUrl}/learn`)]),
      p("StudyQuantum is free. There's no paid plan and no ads, and it will never ask for a card."),
    ],
    reason: "You get this once, because you turned on email from StudyQuantum.",
    footer: listFooter(input),
  });
}

export type WeeklyInput = FooterLinks & {
  /** "December 14 to 20" */
  week: string;
  /** Last week. Null when the reader hides progress or did not study. */
  studied: { days: number; goal: number; lessons: number; problems: number } | null;
  /** The course the next lesson is in. Null when the reader hides progress or has not begun it. */
  course: { title: string; words: string; fraction: number } | null;
  next: Lesson | null;
  reviewsDue: number;
};

/** /review lists what this browser holds, and a mail app often opens another one. */
const emptyList = (siteUrl: string): Block =>
  linkLine(
    "Is the list empty when you open it?",
    "Sign in to bring it to this device",
    `${siteUrl}/account?signin=1&next=%2Freview`,
  );

export function weeklyEmail(input: WeeklyInput): Email {
  const { studied, course, next, reviewsDue } = input;
  const table: Row[] = [];
  if (studied && studied.days > 0) {
    table.push({ label: "Days studied", value: `${studied.days} (your goal is ${studied.goal})` });
    if (studied.lessons > 0) table.push({ label: "Lessons finished", value: String(studied.lessons) });
    if (studied.problems > 0) table.push({ label: "Problems solved", value: String(studied.problems) });
  }
  if (course) table.push({ label: course.title, value: course.words, fraction: course.fraction });
  return layout({
    subject: `Your week on StudyQuantum, ${input.week}`,
    heading: "Your week",
    blocks: [
      under(input.week),
      ...(table.length > 0 ? [rows(table)] : []),
      ...(next
        ? [p(`Next lesson: ${next.title}`), button("Open the next lesson", next.url)]
        : [button("Open StudyQuantum", `${input.siteUrl}/learn`)]),
      ...(reviewsDue > 0
        ? [
            linkLine(
              `${count(reviewsDue, "problem")} ${reviewsDue === 1 ? "is" : "are"} due for review.`,
              "Review now",
              `${input.siteUrl}/review`,
            ),
            emptyList(input.siteUrl),
          ]
        : []),
    ],
    reason: "You get this because you turned on the weekly progress email.",
    footer: listFooter(input),
  });
}

export function reviewsEmail(input: FooterLinks & { reviewsDue: number }): Email {
  const one = input.reviewsDue === 1;
  const heading = `${count(input.reviewsDue, "problem")} to review`;
  return layout({
    subject: "Problems ready to review on StudyQuantum",
    heading,
    blocks: [
      p(
        one
          ? "You've answered this problem before, and it's due again."
          : "You've answered these problems before, and they're due again.",
      ),
      button(one ? "Review the problem" : "Review the problems", `${input.siteUrl}/review`),
      emptyList(input.siteUrl),
    ],
    reason: "You get this because you turned on review reminders.",
    footer: listFooter(input),
  });
}

/** Sent once, about a month before an account nobody has used for two years is deleted. */
export function inactiveEmail(input: { siteUrl: string; deletedAfter: string }): Email {
  return layout({
    subject: "Your StudyQuantum account will be deleted",
    heading: "Your account will be deleted",
    blocks: [
      p("Your StudyQuantum account hasn't been used for almost two years, and we don't keep accounts longer than that."),
      p(`After ${input.deletedAfter}, the account and the progress saved in it will be deleted. To keep them, sign in once before then.`),
      button("Sign in", `${input.siteUrl}/account`),
      p("If you don't need the account, there's nothing to do. The site works the same without one."),
    ],
    reason: "This is a notice about your account. It is sent whether or not you have other emails turned on.",
    footer: [["Privacy", `${input.siteUrl}/privacy`]],
  });
}

export type NewItem = { title: string; summary: string; url: string };

export type OwnerTotals = {
  accounts: number;
  newThisWeek: number;
  newYesterday: number;
  /** Studied on at least one, and at least two, of the last 7 days. */
  active: number;
  returning: number;
  lessons: number;
  problems: number;
  withEmails: number;
};

/** With fewer accounts than this, a total would be about someone. /privacy says so. */
export const TOTALS_FROM = 5;

export function ownerEmail({ siteUrl, totals: t }: { siteUrl: string; totals: OwnerTotals }): Email {
  const people = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  return layout({
    subject: `StudyQuantum: ${people(t.accounts, "account", "accounts")}, ${t.newThisWeek} new this week`,
    heading: `${people(t.accounts, "person has", "people have")} an account`,
    blocks: [
      p(`${people(t.newThisWeek, "account was", "accounts were")} made in the last 7 days, ${t.newYesterday} of them yesterday.`),
      ...(t.accounts < TOTALS_FROM
        ? []
        : [
          p(`${people(t.active, "person", "people")} with an account studied in the last 7 days, ${t.returning} of them on two days or more.`),
          p(`Together they have finished ${people(t.lessons, "lesson", "lessons")} and solved ${people(t.problems, "problem", "problems")}.`),
          p(`${people(t.withEmails, "person gets", "people get")} study emails.`),
          ]),
      p("Visits, with or without an account, are counted in Umami."),
    ],
    reason: "This goes to the address that gets the problem reports, on Mondays and after someone makes an account.",
    footer: [["Privacy", `${siteUrl}/privacy`]],
  });
}

export function lessonsEmail(input: FooterLinks & { items: readonly NewItem[] }): Email {
  const shown = input.items.slice(0, 5);
  const rest = input.items.length - shown.length;
  return layout({
    subject: "New on StudyQuantum",
    heading: "New on StudyQuantum",
    blocks: [
      ...shown.map((item) => ({
        html: `<p class="ink" style="margin:0 0 4px;font:bold 18px/1.4 ${SANS};color:${LIGHT.ink}">${link(item.url, item.title, 18)}</p>${p(item.summary).html}`,
        text: `${curl(item.title)}\n${curl(item.summary)}\n${item.url}`,
      })),
      ...(rest > 0 ? [p(`There ${rest === 1 ? "is" : "are"} ${rest} more on the changes page.`)] : []),
      button("See all changes", `${input.siteUrl}/changes`),
    ],
    reason: "You get this because you turned on emails about new lessons. They come at most once a month.",
    footer: listFooter(input),
  });
}
