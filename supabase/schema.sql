-- SiteRaksha Part 3 & 4+: Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  free_trials_used integer not null default 0,
  plan_status text not null default 'free_trial' check (plan_status in ('free_trial', 'active_shield')),
  plan_expires_at timestamptz,
  weekly_email_alerts boolean not null default true,
  marketing_opt_in boolean not null default true,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists marketing_opt_in boolean not null default true;
alter table public.profiles add column if not exists unsubscribed_at timestamptz;

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Scans table
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  domain text not null,
  overall_health text not null,
  mobile_score integer,
  desktop_score integer,
  report_json jsonb not null,
  is_free_trial boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists scans_user_id_created_at_idx
  on public.scans (user_id, created_at desc);

create index if not exists scans_domain_free_trial_idx
  on public.scans (domain, is_free_trial);

alter table public.scans enable row level security;

drop policy if exists "Users can view own scans" on public.scans;
create policy "Users can view own scans"
  on public.scans
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own scans" on public.scans;
create policy "Users can insert own scans"
  on public.scans
  for insert
  with check (auth.uid() = user_id);

-- 3. Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, marketing_opt_in)
  values (new.id, coalesce(new.email, ''), true)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Domain abuse prevention helper (counts free-trial scans across all accounts)
create or replace function public.count_free_trial_domain_scans(target_domain text)
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.scans
  where lower(domain) = lower(target_domain)
    and is_free_trial = true;
$$;

revoke all on function public.count_free_trial_domain_scans(text) from public;
grant execute on function public.count_free_trial_domain_scans(text) to authenticated;

-- 5. Inquiries & Bug Reports table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  website_url text,
  category text,
  severity text,
  message text not null,
  status text not null default 'New' check (status in ('New', 'In Review', 'Resolved')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_email_created_at_idx
  on public.inquiries (email, created_at desc);

alter table public.inquiries enable row level security;

drop policy if exists "Anyone can submit inquiries or bug reports" on public.inquiries;
create policy "Anyone can submit inquiries or bug reports"
  on public.inquiries
  for insert
  with check (true);

drop policy if exists "Users can view own inquiries by email" on public.inquiries;
create policy "Users can view own inquiries by email"
  on public.inquiries
  for select
  using (
    lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'creatorbridge17@gmail.com'
  );

drop policy if exists "Admin can update inquiry status" on public.inquiries;
create policy "Admin can update inquiry status"
  on public.inquiries
  for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'creatorbridge17@gmail.com');

-- 6. Admin & UPI Verification columns on profiles
alter table public.profiles add column if not exists utr_reference text;
alter table public.profiles add column if not exists monitored_domain text;
alter table public.profiles drop constraint if exists profiles_plan_status_check;
alter table public.profiles
  add constraint profiles_plan_status_check
  check (plan_status in ('free_trial', 'pending_verification', 'active_shield'));

-- 7. Explicit Grants for service_role, authenticated, and anon
grant usage on schema public to anon, authenticated, service_role;
grant all on table public.profiles to service_role;
grant all on table public.scans to service_role;
grant all on table public.inquiries to service_role;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert on table public.scans to authenticated;
grant insert on table public.inquiries to anon, authenticated;
grant select, update on table public.inquiries to authenticated;

alter table public.inquiries drop constraint if exists inquiries_status_check;
alter table public.inquiries
  add constraint inquiries_status_check
  check (status in ('New', 'In Review', 'Resolved', 'new', 'resolved'));
