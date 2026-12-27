-- StudyQuantum accounts: tables, Row Level Security, rate limits and retention.
-- Run once on a new Supabase project (SQL editor, or `supabase db push`).
--
-- Every row about a reader hangs from auth.users with "on delete cascade", so
-- deleting the login deletes all of it. Grants are written out because Supabase
-- no longer adds them to new tables by itself.

-- One row per account, created by the server at first sign-in with the secret
-- key. There is deliberately no trigger: "no profile" is how sign-in knows that
-- an account is new and must have answered the age question.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  time_zone text not null default 'UTC' check (char_length(time_zone) <= 64),
  under16 boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The reader's progress, one row per browser storage key.
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (
    key ~ '^studyquantum:(lesson-progress|problem-progress|saved|why):[a-z0-9./-]{1,200}$'
    or key in ('studyquantum:prefs', 'studyquantum:study-days', 'studyquantum:finished-courses')
  ),
  value jsonb not null check (octet_length(value::text) <= 262144),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Written at each sync; the only progress the email job reads.
create table public.summaries (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) <= 262144),
  updated_at timestamptz not null default now()
);

-- One row per list the reader has answered about, with what they were shown.
create table public.email_choices (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  list text not null check (list in ('progress', 'reviews', 'lessons')),
  enabled boolean not null,
  changed_at timestamptz not null default now(),
  wording text not null default '' check (char_length(wording) <= 400),
  source text not null default '' check (char_length(source) <= 40),
  primary key (user_id, list)
);

-- Every change to a choice, so that what was agreed to, and when, can still be
-- shown after it is turned off. Only the trigger below writes it.
create table public.email_consent_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  list text not null,
  enabled boolean not null,
  at timestamptz not null,
  wording text not null,
  source text not null
);
create index email_consent_log_user on public.email_consent_log (user_id);

-- What was sent. The key makes "claim, then send" safe: a second claim of the
-- same reader, kind and period inserts nothing.
create table public.email_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (char_length(kind) <= 40),
  period text not null check (char_length(period) <= 40),
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  payload jsonb,
  primary key (user_id, kind, period)
);

-- Bug reports. They are not linked to accounts.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('physics', 'typo', 'broken', 'access', 'idea', 'unclear')),
  message text not null check (char_length(message) between 1 and 4000),
  page text not null default '' check (char_length(page) <= 300),
  section text check (char_length(section) <= 200),
  browser text not null default '' check (char_length(browser) <= 60)
);

-- Counters. The key is a bucket name and a salted hash that changes daily.
create table public.rate_limits (
  key text primary key check (char_length(key) <= 200),
  hits integer not null,
  window_start timestamptz not null
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.summaries enable row level security;
alter table public.email_choices enable row level security;
alter table public.email_consent_log enable row level security;
alter table public.email_log enable row level security;
alter table public.reports enable row level security;
alter table public.rate_limits enable row level security;

revoke all on
  public.profiles, public.progress, public.summaries, public.email_choices,
  public.email_consent_log, public.email_log, public.reports, public.rate_limits
from anon, authenticated;

grant select, insert, update, delete on
  public.profiles, public.progress, public.summaries, public.email_choices,
  public.email_log, public.reports, public.rate_limits
to service_role;
-- Not even the server's key may rewrite this one. The revoke is for projects
-- that still give the server every new table by default.
revoke all on public.email_consent_log from service_role;
grant select on public.email_consent_log to service_role;

-- A signed-in reader reaches their own rows and nothing else. They cannot create
-- a profile or change the under-16 flag. email_consent_log, email_log, reports
-- and rate_limits have no policy and no grant for readers.
grant select on public.profiles to authenticated;
grant update (time_zone, updated_at) on public.profiles to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select, insert, update on public.summaries, public.email_choices to authenticated;

create policy own_select on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy own_update on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy own_rows on public.progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_rows on public.summaries for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_rows on public.email_choices for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.log_email_choice()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.enabled = old.enabled and new.wording = old.wording then
      return null;
    end if;
  end if;
  insert into public.email_consent_log (user_id, list, enabled, at, wording, source)
  values (new.user_id, new.list, new.enabled, new.changed_at, new.wording, new.source);
  return null;
end;
$$;
revoke execute on function public.log_email_choice() from public, anon, authenticated;
create trigger log_email_choice after insert or update on public.email_choices
  for each row execute function public.log_email_choice();

-- Counts one use of a key and says whether it is within the limit.
create function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  used integer;
begin
  insert into public.rate_limits as r (key, hits, window_start)
  values (p_key, 1, now())
  on conflict (key) do update set
    hits = case
      when r.window_start <= now() - make_interval(secs => p_window_seconds) then 1
      else least(r.hits, p_limit) + 1
    end,
    window_start = case
      when r.window_start <= now() - make_interval(secs => p_window_seconds) then now()
      else r.window_start
    end
  returning r.hits into used;
  return used <= p_limit;
end;
$$;

-- Everyone with a confirmed address and at least one list on, for the email job.
-- It reads other people's rows, so only the server's secret key may call it.
create function public.email_recipients()
returns table (
  user_id uuid,
  email text,
  time_zone text,
  under16 boolean,
  progress boolean,
  reviews boolean,
  lessons boolean,
  summary jsonb,
  synced_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id, u.email::text, p.time_zone, p.under16,
    coalesce(bool_or(c.enabled) filter (where c.list = 'progress'), false),
    coalesce(bool_or(c.enabled) filter (where c.list = 'reviews'), false),
    coalesce(bool_or(c.enabled) filter (where c.list = 'lessons'), false) and not p.under16,
    s.data, s.updated_at
  from public.profiles p
  join auth.users u on u.id = p.id and u.email_confirmed_at is not null
  join public.email_choices c on c.user_id = p.id
  left join public.summaries s on s.user_id = p.id
  group by p.id, u.email, s.data, s.updated_at
  having bool_or(c.enabled)
  order by p.id;
$$;

-- Accounts unused for 23 months that have not been warned since. The email job
-- sends the warning and records it in email_log with kind 'inactive'.
create function public.inactive_readers()
returns table (user_id uuid, email text)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text
  from auth.users u
  left join public.summaries s on s.user_id = u.id
  where greatest(u.created_at, u.last_sign_in_at, s.updated_at) < now() - interval '23 months'
    and not exists (
      select 1 from public.email_log l
      where l.user_id = u.id and l.kind = 'inactive'
        and l.claimed_at > greatest(u.created_at, u.last_sign_in_at, s.updated_at)
    )
  order by u.id;
$$;

-- Retention, run daily by the email job. An account goes only after 24 months
-- unused AND a warning sent at least 30 days ago, so none is deleted unwarned.
create function public.cleanup_old_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users u
  using
    (
      select a.id, greatest(a.created_at, a.last_sign_in_at, s.updated_at) as last_used
      from auth.users a
      left join public.summaries s on s.user_id = a.id
    ) seen,
    public.email_log l
  where u.id = seen.id
    and seen.last_used < now() - interval '24 months'
    and l.user_id = u.id
    and l.kind = 'inactive'
    and l.sent_at > seen.last_used
    and l.sent_at < now() - interval '30 days';
  -- A login without a profile was never used on this site: a code that nobody
  -- entered, or a provider sign-up that skipped the age question. Its address
  -- must not be kept.
  delete from auth.users u
  where u.created_at < now() - interval '2 days'
    and not exists (select 1 from public.profiles p where p.id = u.id);
  delete from public.email_log where claimed_at < now() - interval '90 days';
  delete from public.reports where created_at < now() - interval '12 months';
  delete from public.rate_limits where window_start < now() - interval '48 hours';
end;
$$;

revoke execute on function
  public.rate_limit_hit(text, integer, integer),
  public.email_recipients(),
  public.inactive_readers(),
  public.cleanup_old_data()
from public, anon, authenticated;

grant execute on function
  public.rate_limit_hit(text, integer, integer),
  public.email_recipients(),
  public.inactive_readers(),
  public.cleanup_old_data()
to service_role;
