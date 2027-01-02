# Switching accounts and email on

Accounts are optional and off by default. With none of the variables below set,
the site builds and works as it always has, and sign-in is not shown.

Read this with a parent or guardian. **An adult has to open and own the
accounts**: Resend asks for 18, Vercel for 16, Google for the legal age to make
a contract, and Supabase's terms speak of business use. Before anyone signs up,
read `/privacy` and `/terms` with that adult, and decide who the privacy page
names as responsible.

## What it costs

| Service | For | Price | Limits that matter (checked 2026-12-26; look again when you sign up) |
|---|---|---|---|
| Vercel, Hobby plan | Hosting and the daily job | Free | Personal, non-commercial use only. The daily job runs once a day. |
| Supabase, Free plan | Sign-in and the database | Free | 500 MB database, 50,000 monthly users, no automatic backups, one day of logs. A project with no activity for a week is paused; the daily job's query usually prevents that, but Supabase does not promise it. |
| Google sign-in | "Continue with Google" | Free | Your name and logo show only after Google verifies the brand. |
| GitHub sign-in | "Continue with GitHub" | Free | |
| Resend, Free plan | Sending email | Free | 100 emails a day, 3,000 a month. The site sends at most 80 automatic ones a day and keeps the rest for sign-in codes. |
| A domain name | So that email can be sent from your own address | **Not free**: a yearly fee to a registrar | `studyquantum.org` is registered at Cloudflare until 2027-08-29. Without a domain, email cannot reach readers. See "Without a domain". |

Nothing asks readers to pay, ever.

## 1. Try it all on your own computer first

No accounts and no keys are needed.

1. `npm install`, then `npm run dev:accounts`.
2. Open <http://localhost:3200/account>.
3. Sign-in codes and sent email appear at <http://127.0.0.1:54329>. The Google
   and GitHub pages there are fakes that accept any address. Use
   `reader@example.com`.
4. To run the daily email job by hand:
   `curl -H "Authorization: Bearer dev-cron-secret-not-real" http://localhost:3200/api/cron/daily`
5. To start again from nothing, stop it and delete `.dev-accounts/db.json`.
6. A development server opens a lesson only after it has been given a route:
   `node scripts/audit/dev-lesson.mjs <pillar>/<course>/<lesson>`.

The whole path can also be checked in one go, in a headless Chrome:
`node scripts/dev-accounts/e2e.mjs`. It starts the stand-in if it is not
running.

## 2. Put the site on its address

Deploy to Vercel as usual and attach the domain. The address is
`https://studyquantum.org`. Below, `<site>` means that address with no slash at the
end. Use the production address everywhere, not a preview one.

## 3. Supabase

1. The adult creates an account at <https://supabase.com>, then a free project.
   Choose a region in the eastern United States, near Vercel's servers. It
   cannot be changed later. (Done: East US, Ohio, and
   `OWNER_CONFIRMS.databaseRegion` in `src/lib/legal/facts.ts` says so for
   `/privacy`.) Keep the database password in a
   password manager. The site never uses it.
2. **SQL Editor**, new query: paste the whole of
   [`supabase/migrations/0001_accounts.sql`](../supabase/migrations/0001_accounts.sql)
   and press **Run**, once. The Table Editor should then show eight tables, each
   with Row Level Security on.
3. **Project Settings, API Keys**: create or copy a publishable key
   (`sb_publishable_...`) and a secret key (`sb_secret_...`). Do not use the
   old `anon` and `service_role` keys. Copy the project URL,
   `https://<ref>.supabase.co`.
4. **Authentication, URL Configuration**:
   - Site URL: `<site>`
   - Redirect URLs: `<site>/auth/callback**` and `<site>/account/confirm**`
     (the two stars matter: the site adds to the end of these addresses).
5. **Authentication, Sign In / Providers**, first card: sign-ups allowed. Then
   the **Email** row: enabled, "Enable magic links and email OTP" on if it is
   shown (without it no code is ever sent),
   code length 6, code lifetime 3600 seconds (the email says one hour). Leave
   the minimum time between emails at 60 seconds. Minimum password length 10,
   no required characters. **Require current password when updating: off**,
   or nobody could replace a forgotten one: the site asks for an emailed code
   instead. "Secure password change" may be on or off. **Confirm email: on.**
6. **Authentication, Auth Hooks, Send Email hook**: type HTTPS, address
   `<site>/api/hooks/send-email`. Generate the secret and copy it
   (`v1,whsec_...`). The site, not Supabase, writes and sends the sign-in email.
7. **Authentication, Rate Limits** (the email field opens only once the hook is
   on; its two cards are saved separately): raise the number of emails sent per hour
   from 2 to 30. At 2, the third reader in an hour gets no code while the site
   still says it was sent. Then turn on **Enable IP address forwarding**. Do not
   skip either. Supabase counts sign-ins per network address (30 in 5 minutes),
   and without forwarding every reader shares the site's address, so a few
   made-up requests from anyone would stop sign-in for everybody. With it on, the site
   sends each reader's address and Supabase counts them apart. The site also
   has limits of its own, and takes 50 new email sign-ups a day.
8. Keep a dated copy of Supabase's data processing terms, and of Resend's if
   you use it. Then set `OWNER_CONFIRMS.transferClauses` in
   `src/lib/legal/facts.ts` to `true`; `/privacy` does not mention the contract
   clauses for readers in the EU and UK until you do.

### How a password is set

A password is stored only after the code sent to its address has been typed in
(`api/auth/verify`). Making an account, changing a password and replacing a
forgotten one are the same three steps: address and new password, emailed code,
done. So nobody can put a password on an address that is not theirs, and
Supabase's own sign-up address (`/signup`) is never called. Saving one signs
every other device out. Keep the publishable key out of the page and out of
the repository all the same: with it, a stranger could call `/signup` directly.
(A password planted that way is overwritten when the reader's account is made.)

The shortest password is 10 characters. NIST SP 800-63B-4 asks for 15 where a
password is the only proof. This is less on purpose: the account holds study
progress and an email address, and there are three other ways to sign in.

### The popup

What a reader without an account is asked, and when:

1. **The first finished piece of work**: the offer in the page itself
   (`FirstWorkInvite.tsx`), once, under the first finished lesson or under a
   first problem solved on its own page. It says what an account keeps and that
   it can be deleted, with two equal answers. A reader who solves two problems
   inside the first lesson still gets it at the end of that lesson.
2. **The second finished lesson**: one question about a weekly goal
   (`asksAboutGoal` in `src/lib/learning/prefs.ts`), and no offer. Until it is
   answered or a third lesson is finished, it also stands at the end of
   either finished lesson when that is opened again.
3. **Two finished things after the offer in the page**: the popup, described
   below. Not on a page that has asked about the goal.

Nothing is asked on arrival, and never two of these on one page view. "No
thanks" ends every offer. What was offered and answered is kept under one key,
`studyquantum:account-offer` (`popupRule.ts`), and the goal with the reader's
other choices.

The popup is a small card in the corner, once the reader has paused. On a
lesson page it waits for the lesson to be finished. It comes at most twice ever,
two weeks and three finished things apart. Why it is like that (pages read on
2026-12-27):

| Choice | Evidence | Kind |
|---|---|---|
| Never on arrival | [Nielsen Norman Group](https://www.nngroup.com/articles/popups/): no popup before a reader has had something from the site. A shop's [randomized trial](http://faculty.marshall.usc.edu/jinchi-lv/publications/ISR-HMSLG21.pdf) with 75,914 visitors: asking at once raised sign-ups by 58%, and 12.75% of those asked left (0.53% without) | usability research, experiment |
| After finished work, and it can be put off | [Duolingo](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker): moving sign-up later raised daily users by about 20% | company report |
| Right after a finished piece of work, never during one | [Adamczyk and Bailey 2004](https://hci.rwth-aachen.de/materials/conferences/CHI2004/1p271.pdf): annoyance 56% higher at the worst moment than at the best (16 people, in a lab) | experiment |
| A card, not a window that blocks the page | Nielsen Norman Group, and [Google Search](https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials): a small part of the screen | guidance |
| "Not now", with no guilt in the words | [Nielsen Norman Group](https://www.nngroup.com/articles/shaming-users/) | usability research |

The exact numbers (two finished things, 2 and 6 seconds, 14 days) are
judgment. No published test of them was found.

## 4. Google sign-in (leave out if you do not want it)

1. The adult opens <https://console.cloud.google.com> and makes a project.
2. **Google Auth Platform, Branding**: app name StudyQuantum, a support email
   (it can only be the address of the Google account you use here, so use one made
   for the project), home page `<site>`, privacy policy `<site>/privacy`, terms
   `<site>/terms`, authorized domains `studyquantum.org` and
   `<ref>.supabase.co`, no logo.
3. **Audience**: External, then **Publish app** so it is "In production".
4. **Data access**: only `openid`, `userinfo.email` and `userinfo.profile`.
5. **Clients, Create**: Web application.
   - Authorized JavaScript origin: `<site>`
   - Authorized redirect URI: `https://<ref>.supabase.co/auth/v1/callback`
   - Copy the client secret at once. Google shows it only one time.
6. In Supabase, **Authentication, Sign In / Providers, Google**: enable it and
   paste the client ID and client secret.

## 5. GitHub sign-in (leave out if you do not want it)

1. GitHub, **Settings, Developer settings, OAuth Apps, New OAuth App**.
   - Application name: StudyQuantum
   - Homepage URL: `<site>`
   - Authorization callback URL: `https://<ref>.supabase.co/auth/v1/callback`
   - Leave Device Flow off.
2. Register, then **Generate a new client secret**.
3. In Supabase, **Authentication, Sign In / Providers, GitHub**: enable it and
   paste both.

## 6. Email: a domain and Resend

1. The domain is `studyquantum.org`, at Cloudflare.
2. At <https://resend.com>, **Domains, Add domain**: `mail.studyquantum.org`,
   region North Virginia. The subdomain keeps mail apart from the main name. Use
   **Sign in to Cloudflare**, which adds the records by itself, or copy every
   record it shows into Cloudflare's DNS, exactly. Wait until Resend says
   "Verified".
3. Add one more DNS record, type TXT, name `_dmarc`, value
   `v=DMARC1; p=none;`.
4. **API Keys, Create**, with sending access only. This is `RESEND_API_KEY`.
5. **Webhooks, Add**: address `<site>/api/email/webhook`, events
   `email.bounced`, `email.complained` and `email.suppressed`. Copy the signing
   secret (`whsec_...`). This turns email off for addresses that bounce or
   report spam.
6. Leave open tracking and click tracking **off**. The privacy page says there
   is none.

### Without a domain

Google and GitHub sign-in still work. Set `ACCOUNTS_PROVIDERS` to
`google,github` and leave the `RESEND_` variables and `EMAIL_FROM` empty: no
email sign-in, no email of any kind. One consequence: the warning before an
unused account is deleted cannot be sent, so no unused account is deleted, and
the sentence on `/privacy` about 24 months is then not carried out. Add a domain
before that matters, or change the sentence.

## 7. The variables in Vercel

**Project, Settings, Environment Variables**, for **Production** only. Choose the
type Secret for keys and secrets, and Config for the rest. Never put a value in
the repository, and never start a name with `NEXT_PUBLIC_` except the site's
address and the contact address, which are public anyway.

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `<site>`. Canonical links, the sitemap and share cards use it, with or without accounts |
| `SITE_URL` | `<site>` |
| `SUPABASE_URL` | `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |
| `SUPABASE_SECRET_KEY` | `sb_secret_...` |
| `SEND_EMAIL_HOOK_SECRET` | `v1,whsec_...` from step 3.6 |
| `ACCOUNTS_PROVIDERS` | any of `google,github,email` |
| `RESEND_API_KEY` | from step 6.4 |
| `EMAIL_FROM` | `StudyQuantum <hello@mail.studyquantum.org>` |
| `RESEND_WEBHOOK_SECRET` | `whsec_...` from step 6.5 |
| `REPORTS_TO_EMAIL` | where bug reports are sent, and the totals of accounts on Mondays and after a new one (`src/lib/email/owner.ts`) |
| `UNSUBSCRIBE_SECRET` | a long random string of your own |
| `CRON_SECRET` | another long random string |
| `NEXT_PUBLIC_CONTACT_EMAIL` | a project address shown on the legal pages (not a personal one). **Required**: without it a built site shows no sign-in |

To make a long random string:
`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`

Then **redeploy**. The account pages are built ahead of time, so a changed
variable does nothing until the next build. Vercel sends `CRON_SECRET` with the
daily job by itself; the job is listed in `vercel.json` and runs between 16:00 and
16:59 UTC.

Also in Vercel: turn off model training on your content (team settings), and
make sure Deployment Protection does not cover the production address, or
Supabase cannot reach the email hook.

Rate limits trust the `x-forwarded-for` header to tell callers apart. Vercel
overwrites that header, so it is safe there. **On another host it is not**:
anyone could send a made-up one.

## 8. Check the live site once

With your own address:

1. Make an account by email code, then by Google and GitHub.
2. Tick an email, then use the unsubscribe link in it (the welcome email comes
   with the next daily run).
3. Finish a lesson on one device and see it on another.
4. Download your data, then delete the account, and look in Supabase's Table
   Editor that nothing of it is left.
5. Send a report from a lesson.

To read reports: put `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`
(which git ignores) and run `node --env-file=.env.local scripts/reports.mjs`.

## Switching it off

- **Email only:** delete `RESEND_API_KEY` in Vercel and redeploy. Email sign-in
  disappears and nothing is sent.
- **Accounts altogether:** delete `ACCOUNTS_PROVIDERS` and the three
  `SUPABASE_` variables and redeploy. Sign-in disappears and the site works
  without it; readers keep the progress in their browsers.

Switching off does not delete anything in Supabase, and the daily cleanup stops
with it. Tell account holders first. Then either delete the Supabase project
(which removes everything), or keep it and run
`select public.cleanup_old_data();` in the SQL editor now and then. If the keys
may have leaked, delete them in Supabase and Resend as well.
