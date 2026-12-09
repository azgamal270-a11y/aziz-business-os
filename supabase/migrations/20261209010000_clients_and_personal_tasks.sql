-- Add personal client records and personal ownership to tasks.
-- Existing workspace task data is retained and attributed to its creator.

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 200),
  email text,
  phone text,
  status text not null default 'active' check (status in ('active', 'lead', 'inactive')),
  created_at timestamptz not null default now()
);

create index clients_user_created_at_idx on public.clients (user_id, created_at desc);

alter table public.tasks alter column workspace_id drop not null;
alter table public.tasks add column user_id uuid references auth.users (id) on delete cascade;
update public.tasks set user_id = created_by where user_id is null;
alter table public.tasks alter column user_id set not null;
alter table public.tasks add column client_id uuid references public.clients (id) on delete set null;
alter table public.tasks add column is_completed boolean not null default false;

-- Keep legacy task visibility aligned with the new personal ownership model.
drop policy if exists "Members can view workspace tasks" on public.tasks;
drop policy if exists "Members can create workspace tasks" on public.tasks;
drop policy if exists "Members can update workspace tasks" on public.tasks;
drop policy if exists "Workspace admins can delete tasks" on public.tasks;

alter table public.clients enable row level security;
create policy "Users can manage their own clients"
  on public.clients for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can manage their own tasks"
  on public.tasks for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
