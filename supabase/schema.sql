-- Puppy Study online storage. Paste all of this into Supabase's SQL Editor and choose Run.
-- Running it again is safe and deletes nothingac.
--
-- Every "data" column is encrypted on the device before it is sent. Row level security lets a
-- signed-in parent reach only the rows of their own account, and lets nobody else reach anything.

create table if not exists public.families (
  owner uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- A known word, encrypted. Shows whether a family code is the right one.
  data text not null check (length(data) <= 500)
);

create table if not exists public.children (
  owner uuid not null default auth.uid() references public.families (owner) on delete cascade,
  child_id text not null check (child_id ~ '^[0-9a-f]{32}$'),
  data text not null check (length(data) <= 2000),
  primary key (owner, child_id)
);

create table if not exists public.backups (
  owner uuid not null default auth.uid(),
  child_id text not null,
  -- One backup a day. A later one on the same day replaces it.
  day date not null,
  saved_at timestamptz not null default now(),
  data text not null check (length(data) <= 20000000),
  primary key (owner, child_id, day),
  foreign key (owner, child_id) references public.children (owner, child_id) on delete cascade
);

create table if not exists public.tasks (
  owner uuid not null default auth.uid(),
  child_id text not null,
  id text not null check (id ~ '^[0-9a-f]{32}$'),
  -- Goes up by one with every change, so two devices never overwrite each other unseen.
  version integer not null default 1,
  data text not null check (length(data) <= 2000),
  primary key (owner, child_id, id),
  foreign key (owner, child_id) references public.children (owner, child_id) on delete cascade
);

create or replace function public.stamp_backup() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.saved_at := now();
  return new;
end $$;
create or replace trigger stamp_backup before insert or update on public.backups
  for each row execute function public.stamp_backup();

do $$
declare
  name text;
begin
  foreach name in array array['families', 'children', 'backups', 'tasks'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', name);
    execute format('drop policy if exists "Own family only" on public.%I', name);
    execute format(
      'create policy "Own family only" on public.%I for all to authenticated
         using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner)',
      name
    );
  end loop;
end $$;
