-- Job Application Tracker, Supabase schema.
-- Run this once in the SQL editor of your own Supabase project.
-- It creates the applications table the app reads and writes through
-- src/lib/supabase.ts, and turns on row level security so a signed in user
-- can only ever see and change their own records.
-- The live portfolio demo does not use this table. It runs in demo mode with
-- sample data in the browser until real keys are supplied through the
-- environment variables described in .env.example.

create table if not exists public.applications (
  id bigint primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  company text not null,
  role text not null,
  stage text not null default 'Saved'
    check (stage in ('Saved', 'Applied', 'Screening', 'Interview', 'Offer', 'Closed')),
  applied_date date,
  next_step text not null default '',
  next_date date,
  location text not null default '',
  work_type text not null default 'Remote'
    check (work_type in ('Remote', 'Hybrid', 'On site')),
  source text not null default '',
  salary text not null default '',
  priority text not null default 'Medium'
    check (priority in ('High', 'Medium', 'Low')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_owner_next_date_idx
  on public.applications (owner_id, next_date);

create index if not exists applications_owner_stage_idx
  on public.applications (owner_id, stage);

alter table public.applications enable row level security;

-- Row level security notes:
-- 1. Every policy compares owner_id with auth.uid(), the signed in user.
-- 2. There is no public read policy, so the anon key alone can read nothing.
-- 3. A coach or mentor view would be a separate role with its own policies,
--    added deliberately, never by loosening these owner policies.
drop policy if exists "Users read their own applications" on public.applications;
create policy "Users read their own applications"
  on public.applications for select
  using (auth.uid() = owner_id);

drop policy if exists "Users create their own applications" on public.applications;
create policy "Users create their own applications"
  on public.applications for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Users update their own applications" on public.applications;
create policy "Users update their own applications"
  on public.applications for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Users delete their own applications" on public.applications;
create policy "Users delete their own applications"
  on public.applications for delete
  using (auth.uid() = owner_id);
