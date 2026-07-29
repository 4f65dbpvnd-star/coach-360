-- Coach 360 MVP schema for Supabase
-- Run this file in the Supabase SQL editor.

create extension if not exists "pgcrypto";

do $$ begin
  create type public.sex as enum ('female', 'male', 'other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.goal_type as enum ('performance', 'maintenance', 'weight_loss', 'weight_gain');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.activity_level as enum ('low', 'moderate', 'high', 'very_high');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.sport_type as enum ('swim', 'bike', 'run', 'strength', 'mobility', 'other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.intensity_level as enum ('low', 'moderate', 'high', 'very_high');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.meal_type as enum ('breakfast', 'lunch', 'snack', 'dinner', 'during_workout');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.raw_or_cooked as enum ('raw', 'cooked', 'not_applicable');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.hrv_status as enum ('low', 'stable', 'high', 'unknown');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  first_name text not null,
  birth_date date,
  sex public.sex not null default 'other',
  height_cm numeric(5,2) check (height_cm between 90 and 230),
  current_weight_kg numeric(5,2) check (current_weight_kg between 30 and 250),
  target_weight_kg numeric(5,2) check (target_weight_kg between 30 and 250),
  goal public.goal_type not null default 'maintenance',
  sports public.sport_type[] not null default '{}',
  activity_level public.activity_level not null default 'moderate',
  food_preferences text[] not null default '{}',
  food_exclusions text[] not null default '{}',
  usual_meals_per_day int not null default 4 check (usual_meals_per_day between 1 and 8),
  reference_nutrition_plan jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_date date not null,
  sport public.sport_type not null,
  session_type text not null,
  planned_duration_min int check (planned_duration_min >= 0),
  planned_intensity public.intensity_level,
  completed_duration_min int check (completed_duration_min >= 0),
  completed_intensity public.intensity_level,
  garmin_calories int check (garmin_calories >= 0),
  feeling_after int check (feeling_after between 1 and 10),
  comment text,
  external_source text,
  external_activity_id text,
  external_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, external_source, external_activity_id)
);

create index if not exists training_sessions_user_date_idx on public.training_sessions(user_id, session_date desc);

create table if not exists public.recovery_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  sleep_duration_min int check (sleep_duration_min between 0 and 1000),
  sleep_score int check (sleep_score between 0 and 100),
  resting_hr int check (resting_hr between 25 and 120),
  hrv_ms numeric(6,2),
  hrv_status public.hrv_status not null default 'unknown',
  body_battery int check (body_battery between 0 and 100),
  stress_level int check (stress_level between 0 and 100),
  weight_kg numeric(5,2) check (weight_kg between 30 and 250),
  perceived_fatigue int check (perceived_fatigue between 1 and 10),
  soreness text,
  motivation int check (motivation between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, entry_date)
);

create index if not exists recovery_entries_user_date_idx on public.recovery_entries(user_id, entry_date desc);

create table if not exists public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_date date not null,
  meal_type public.meal_type not null,
  title text,
  photo_path text,
  estimated_calories int check (estimated_calories >= 0),
  estimated_protein_g numeric(6,2) check (estimated_protein_g >= 0),
  estimated_carbs_g numeric(6,2) check (estimated_carbs_g >= 0),
  estimated_fat_g numeric(6,2) check (estimated_fat_g >= 0),
  user_comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists meal_entries_user_date_idx on public.meal_entries(user_id, meal_date desc);

create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_entry_id uuid not null references public.meal_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  food_name text not null,
  quantity_g numeric(8,2) check (quantity_g > 0),
  quantity_ml numeric(8,2) check (quantity_ml > 0),
  raw_or_cooked public.raw_or_cooked not null default 'not_applicable',
  calories int check (calories >= 0),
  protein_g numeric(6,2) check (protein_g >= 0),
  carbs_g numeric(6,2) check (carbs_g >= 0),
  fat_g numeric(6,2) check (fat_g >= 0),
  created_at timestamptz not null default now()
);

create index if not exists meal_items_user_idx on public.meal_items(user_id);

create table if not exists public.favorite_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  meal_type public.meal_type,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorite_meal_items (
  id uuid primary key default gen_random_uuid(),
  favorite_meal_id uuid not null references public.favorite_meals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  food_name text not null,
  quantity_g numeric(8,2),
  quantity_ml numeric(8,2),
  raw_or_cooked public.raw_or_cooked not null default 'not_applicable',
  created_at timestamptz not null default now()
);

create table if not exists public.nutrition_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_text text not null,
  response jsonb not null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.weekly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  report jsonb not null,
  created_at timestamptz not null default now(),
  unique(user_id, week_start)
);

alter table public.profiles enable row level security;
alter table public.training_sessions enable row level security;
alter table public.recovery_entries enable row level security;
alter table public.meal_entries enable row level security;
alter table public.meal_items enable row level security;
alter table public.favorite_meals enable row level security;
alter table public.favorite_meal_items enable row level security;
alter table public.nutrition_recommendations enable row level security;
alter table public.weekly_reports enable row level security;

drop policy if exists "profiles owner access" on public.profiles;
create policy "profiles owner access" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "training owner access" on public.training_sessions;
create policy "training owner access" on public.training_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "recovery owner access" on public.recovery_entries;
create policy "recovery owner access" on public.recovery_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "meal entries owner access" on public.meal_entries;
create policy "meal entries owner access" on public.meal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "meal items owner access" on public.meal_items;
create policy "meal items owner access" on public.meal_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "favorite meals owner access" on public.favorite_meals;
create policy "favorite meals owner access" on public.favorite_meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "favorite meal items owner access" on public.favorite_meal_items;
create policy "favorite meal items owner access" on public.favorite_meal_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "nutrition recommendations owner access" on public.nutrition_recommendations;
create policy "nutrition recommendations owner access" on public.nutrition_recommendations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "weekly reports owner access" on public.weekly_reports;
create policy "weekly reports owner access" on public.weekly_reports
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

drop policy if exists "meal photo read owner folder" on storage.objects;
create policy "meal photo read owner folder" on storage.objects
  for select using (
    bucket_id = 'meal-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "meal photo write owner folder" on storage.objects;
create policy "meal photo write owner folder" on storage.objects
  for insert with check (
    bucket_id = 'meal-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "meal photo update owner folder" on storage.objects;
create policy "meal photo update owner folder" on storage.objects
  for update using (
    bucket_id = 'meal-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  ) with check (
    bucket_id = 'meal-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "meal photo delete owner folder" on storage.objects;
create policy "meal photo delete owner folder" on storage.objects
  for delete using (
    bucket_id = 'meal-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
