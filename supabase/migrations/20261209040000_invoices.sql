-- Invoices belong to their creator; client references must belong to the same user.
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  invoice_number text not null,
  description text not null check (char_length(trim(description)) between 1 and 500),
  amount numeric(12, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  issue_date date not null default current_date,
  due_date date,
  created_at timestamptz not null default now(),
  constraint invoices_user_number_unique unique (user_id, invoice_number),
  constraint invoices_due_date_valid check (due_date is null or due_date >= issue_date)
);

create index invoices_user_created_at_idx on public.invoices (user_id, created_at desc);

alter table public.invoices enable row level security;
grant select, insert, update, delete on public.invoices to authenticated;

create policy "Users can manage their own invoices"
  on public.invoices for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (client_id is null or exists (
      select 1 from public.clients c
      where c.id = client_id and c.user_id = (select auth.uid())
    ))
  );
