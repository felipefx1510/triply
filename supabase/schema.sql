-- =============================================================================
-- Triply — Etapa 3 (Supabase Schema, RLS, Triggers, Storage & LGPD)
-- Execute este script no SQL Editor do projeto Supabase.
-- É idempotente: pode ser re-executado com segurança.
-- =============================================================================

-- 1. Tabelas ------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  avatar_url text,
  terms_accepted_at timestamptz,
  terms_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  destination_id text not null,
  start_date date not null,
  end_date date not null,
  travelers integer not null default 1 check (travelers >= 1),
  budget numeric(12, 2) not null default 0 check (budget >= 0),
  description text,
  notification_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_date_order check (end_date >= start_date)
);

create table if not exists public.itinerary_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_number integer not null check (day_number >= 1),
  date date not null,
  title text not null,
  unique (trip_id, day_number)
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.itinerary_days (id) on delete cascade,
  time text not null,
  title text not null,
  location text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  description text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  category text not null check (
    category in ('hospedagem', 'transporte', 'alimentacao', 'passeios', 'compras', 'outros')
  ),
  date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  label text not null,
  checked boolean not null default false,
  category text,
  created_at timestamptz not null default now()
);

create table if not exists public.trip_photos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  storage_path text not null,
  caption text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

-- 2. Índices ------------------------------------------------------------------

create index if not exists idx_trips_user_id on public.trips (user_id);
create index if not exists idx_trips_start_date on public.trips (start_date);
create index if not exists idx_itinerary_days_trip_id on public.itinerary_days (trip_id);
create index if not exists idx_activities_day_id on public.activities (day_id);
create index if not exists idx_expenses_trip_id on public.expenses (trip_id);
create index if not exists idx_checklist_items_trip_id on public.checklist_items (trip_id);
create index if not exists idx_trip_photos_trip_id on public.trip_photos (trip_id);

-- 3. Triggers de updated_at e criação automática de perfil --------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_trips_updated_at on public.trips;
create trigger trg_trips_updated_at
  before update on public.trips
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_terms_accepted_at timestamptz;
  v_terms_version text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'Viajante'), '@', 1)
  );

  if (new.raw_user_meta_data ->> 'terms_accepted_at') is not null then
    v_terms_accepted_at := (new.raw_user_meta_data ->> 'terms_accepted_at')::timestamptz;
  end if;

  v_terms_version := nullif(trim(new.raw_user_meta_data ->> 'terms_version'), '');

  insert into public.profiles (id, name, terms_accepted_at, terms_version)
  values (new.id, v_name, v_terms_accepted_at, v_terms_version)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Row Level Security (RLS) -------------------------------------------------

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.itinerary_days enable row level security;
alter table public.activities enable row level security;
alter table public.expenses enable row level security;
alter table public.checklist_items enable row level security;
alter table public.trip_photos enable row level security;

-- profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete using (id = auth.uid());

-- trips
drop policy if exists "trips_all_own" on public.trips;
create policy "trips_all_own" on public.trips
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- itinerary_days
drop policy if exists "itinerary_days_all_own" on public.itinerary_days;
create policy "itinerary_days_all_own" on public.itinerary_days
  for all
  using (
    exists (
      select 1 from public.trips t
      where t.id = itinerary_days.trip_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = itinerary_days.trip_id and t.user_id = auth.uid()
    )
  );

-- activities
drop policy if exists "activities_all_own" on public.activities;
create policy "activities_all_own" on public.activities
  for all
  using (
    exists (
      select 1
      from public.itinerary_days d
      join public.trips t on t.id = d.trip_id
      where d.id = activities.day_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.itinerary_days d
      join public.trips t on t.id = d.trip_id
      where d.id = activities.day_id and t.user_id = auth.uid()
    )
  );

-- expenses
drop policy if exists "expenses_all_own" on public.expenses;
create policy "expenses_all_own" on public.expenses
  for all
  using (
    exists (
      select 1 from public.trips t
      where t.id = expenses.trip_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = expenses.trip_id and t.user_id = auth.uid()
    )
  );

-- checklist_items
drop policy if exists "checklist_items_all_own" on public.checklist_items;
create policy "checklist_items_all_own" on public.checklist_items
  for all
  using (
    exists (
      select 1 from public.trips t
      where t.id = checklist_items.trip_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = checklist_items.trip_id and t.user_id = auth.uid()
    )
  );

-- trip_photos
drop policy if exists "trip_photos_all_own" on public.trip_photos;
create policy "trip_photos_all_own" on public.trip_photos
  for all
  using (
    exists (
      select 1 from public.trips t
      where t.id = trip_photos.trip_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = trip_photos.trip_id and t.user_id = auth.uid()
    )
  );

-- 5. Função LGPD — Exclusão definitiva da conta -------------------------------

create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  -- Apaga o usuário de auth.users; ON DELETE CASCADE remove profiles, trips e filhos.
  delete from auth.users where id = v_user_id;
end;
$$;

revoke all on function public.delete_user() from public;
grant execute on function public.delete_user() to authenticated;

-- 6. Storage Buckets (privados, isolados por {user_id}/...) -------------------

insert into storage.buckets (id, name, public)
values
  ('trip-photos', 'trip-photos', false),
  ('avatars', 'avatars', false)
on conflict (id) do nothing;

drop policy if exists "storage_select_own" on storage.objects;
create policy "storage_select_own" on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('trip-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_insert_own" on storage.objects;
create policy "storage_insert_own" on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('trip-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_update_own" on storage.objects;
create policy "storage_update_own" on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('trip-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('trip-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_delete_own" on storage.objects;
create policy "storage_delete_own" on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('trip-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
