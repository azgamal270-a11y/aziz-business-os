-- Enforce that optional client links belong to the same authenticated user.
-- The initial policies checked row ownership but did not validate referenced clients.
drop policy if exists "Users can manage their own tasks" on public.tasks;
create policy "Users can manage their own tasks"
  on public.tasks for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (client_id is null or exists (
      select 1 from public.clients c
      where c.id = client_id and c.user_id = (select auth.uid())
    ))
  );

drop policy if exists "Users can manage their own transactions" on public.transactions;
create policy "Users can manage their own transactions"
  on public.transactions for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (client_id is null or exists (
      select 1 from public.clients c
      where c.id = client_id and c.user_id = (select auth.uid())
    ))
  );
