-- =============================================================================
-- Excel Tasks — Supabase Migration SQL
-- 1. Live Community Chat (`public.chat_messages`) + RLS + Realtime Publication
-- 2. Secure Self-Service Account Deletion (`public.delete_own_account()`)
-- Run this once in your Supabase SQL Editor.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. COMMUNITY CHAT TABLE (`public.chat_messages`)
-- -----------------------------------------------------------------------------
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  content text not null check (char_length(trim(content)) > 0 and char_length(content) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_created_at
  on public.chat_messages (created_at asc);

alter table public.chat_messages enable row level security;

-- Anyone (including Guests / anon) can read recent community chat messages
drop policy if exists "Anyone can read chat messages" on public.chat_messages;
create policy "Anyone can read chat messages"
  on public.chat_messages for select
  to anon, authenticated
  using (true);

-- Authenticated members can post messages as themselves
drop policy if exists "Authenticated users can send own chat messages" on public.chat_messages;
create policy "Authenticated users can send own chat messages"
  on public.chat_messages for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Authenticated members can delete their own messages
drop policy if exists "Users can delete own chat messages" on public.chat_messages;
create policy "Users can delete own chat messages"
  on public.chat_messages for delete
  to authenticated
  using (auth.uid() = user_id);

-- Add chat_messages to Supabase Realtime publication (idempotent)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end
$$;

-- -----------------------------------------------------------------------------
-- 2. SECURE ACCOUNT DELETION RPC (`public.delete_own_account()`)
-- Verifies auth.uid(), permanently deletes profile, progress, chat messages,
-- and the auth.users row without ever exposing a service_role key to the client.
-- -----------------------------------------------------------------------------
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Delete user-owned rows across all app tables
  delete from public.chat_messages where user_id = v_uid;
  delete from public.submissions where user_id = v_uid;
  delete from public.user_tasks where user_id = v_uid;
  delete from public.profiles where id = v_uid;

  -- Permanently remove the Supabase Auth user
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
