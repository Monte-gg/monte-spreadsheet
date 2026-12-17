-- =============================================================================
-- SheetTrack — Supabase Postgres Schema & Row Level Security (RLS)
-- Multi-user Excel practice & automated .xlsx grading platform
-- =============================================================================

-- Enable UUID generation if not already enabled
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- Stores user display info and live leaderboard metrics.
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  tasks_completed integer not null default 0,
  total_submissions integer not null default 0,
  passed_submissions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. TASKS TABLE
-- Stores dynamically generated randomized Excel tasks + grading specs.
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  template_id text not null,
  tier text not null check (tier in ('Beginner', 'Intermediate', 'Pro')),
  title text not null,
  description text not null,
  required_functions text[] not null default '{}',
  seed_data jsonb not null,
  grading_spec jsonb not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_tier on public.tasks(tier);
create index if not exists idx_tasks_created_at on public.tasks(created_at desc);

-- -----------------------------------------------------------------------------
-- 3. USER_TASKS TABLE
-- Tracks each friend's personal "My Tasks" list and Done ✓ completion state.
-- -----------------------------------------------------------------------------
create table if not exists public.user_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'done')),
  best_score integer not null default 0 check (best_score >= 0 and best_score <= 100),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, task_id)
);

create index if not exists idx_user_tasks_user on public.user_tasks(user_id);
create index if not exists idx_user_tasks_status on public.user_tasks(user_id, status);

-- -----------------------------------------------------------------------------
-- 4. SUBMISSIONS TABLE
-- Stores every uploaded .xlsx grading result and cell-by-cell diagnostics.
-- -----------------------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  task_title text not null,
  file_name text not null,
  score integer not null check (score >= 0 and score <= 100),
  formula_error_count integer not null default 0,
  passed boolean not null default false,
  diagnostics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_user on public.submissions(user_id, created_at desc);
create index if not exists idx_submissions_task on public.submissions(task_id);

-- -----------------------------------------------------------------------------
-- 5. TRIGGERS & FUNCTIONS
-- -----------------------------------------------------------------------------

-- Auto-create a profile row whenever a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
    split_part(coalesce(new.email, 'Friend'), '@', 1)
  );

  insert into public.profiles (id, display_name, email)
  values (new.id, v_name, new.email)
  on conflict (id) do update
    set display_name = excluded.display_name,
        email = excluded.email,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update user_tasks and profile leaderboard counters on every submission
create or replace function public.handle_submission_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Upsert into user_tasks: preserve 'done' if already completed, update best_score
  insert into public.user_tasks (user_id, task_id, status, best_score, completed_at)
  values (
    new.user_id,
    new.task_id,
    case when new.passed then 'done' else 'in_progress' end,
    new.score,
    case when new.passed then now() else null end
  )
  on conflict (user_id, task_id) do update
    set best_score = greatest(public.user_tasks.best_score, excluded.best_score),
        status = case
          when public.user_tasks.status = 'done' or excluded.status = 'done' then 'done'
          else 'in_progress'
        end,
        completed_at = coalesce(public.user_tasks.completed_at, excluded.completed_at);

  -- Recompute accurate profile counters (prevents double counting)
  update public.profiles
  set
    tasks_completed = (
      select count(*)::integer
      from public.user_tasks
      where user_id = new.user_id and status = 'done'
    ),
    total_submissions = (
      select count(*)::integer
      from public.submissions
      where user_id = new.user_id
    ),
    passed_submissions = (
      select count(*)::integer
      from public.submissions
      where user_id = new.user_id and passed = true
    ),
    updated_at = now()
  where id = new.user_id;

  return new;
end;
$$;

drop trigger if exists on_submission_created on public.submissions;
create trigger on_submission_created
  after insert on public.submissions
  for each row execute procedure public.handle_submission_created();

-- -----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.user_tasks enable row level security;
alter table public.submissions enable row level security;

-- PROFILES: Authenticated friends can view everyone (for live leaderboard),
-- and can insert/update only their own profile.
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- TASKS: Any authenticated friend can view all tasks and generate new ones.
drop policy if exists "Tasks are viewable by authenticated users" on public.tasks;
create policy "Tasks are viewable by authenticated users"
  on public.tasks for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can create tasks" on public.tasks;
create policy "Authenticated users can create tasks"
  on public.tasks for insert
  to authenticated
  with check (auth.uid() = created_by or created_by is null);

-- USER_TASKS: Users manage their own task list; authenticated friends can read for stats.
drop policy if exists "Users can view own user_tasks" on public.user_tasks;
create policy "Users can view own user_tasks"
  on public.user_tasks for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can start tasks" on public.user_tasks;
create policy "Users can start tasks"
  on public.user_tasks for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own user_tasks" on public.user_tasks;
create policy "Users can update own user_tasks"
  on public.user_tasks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove own user_tasks" on public.user_tasks;
create policy "Users can remove own user_tasks"
  on public.user_tasks for delete
  to authenticated
  using (auth.uid() = user_id);

-- SUBMISSIONS: Users can view and create their own submissions.
drop policy if exists "Users can view own submissions" on public.submissions;
create policy "Users can view own submissions"
  on public.submissions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own submissions" on public.submissions;
create policy "Users can create own submissions"
  on public.submissions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Enable Realtime on profiles and tasks so the Friends Leaderboard & task list update live
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.tasks;
