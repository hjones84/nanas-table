-- Nana's Table — Supabase Database Schema
-- Run this in the Supabase SQL Editor

create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  avatar_url text,
  role text not null default 'family' check (role in ('family', 'nana')),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can read all profiles" on public.profiles for select using (true);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create table public.dinner_events (
  id uuid default gen_random_uuid() primary key,
  date date not null,
  time time not null default '18:00:00',
  host_id uuid references public.profiles(id) on delete cascade not null,
  meal_description text,
  confirmed boolean default false,
  created_at timestamptz default now()
);
alter table public.dinner_events enable row level security;
create policy "Anyone can read dinner events" on public.dinner_events for select using (true);
create policy "Authenticated users can insert" on public.dinner_events for insert with check (auth.uid() = host_id);
create policy "Hosts can update their events" on public.dinner_events for update using (auth.uid() = host_id);
create policy "Hosts can delete their events" on public.dinner_events for delete using (auth.uid() = host_id);

create table public.nana_preferences (
  id uuid primary key default '00000000-0000-0000-0000-000000000001',
  dietary_notes text[] default '{}',
  favorite_meals text[] default '{}',
  conversation_starters text[] default '{}',
  updated_at timestamptz default now()
);
alter table public.nana_preferences enable row level security;
create policy "Anyone can read preferences" on public.nana_preferences for select using (true);
create policy "Authenticated users can upsert preferences" on public.nana_preferences for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update preferences" on public.nana_preferences for update using (auth.role() = 'authenticated');

create table public.memory_entries (
  id uuid default gen_random_uuid() primary key,
  dinner_event_id uuid references public.dinner_events(id) on delete set null,
  author_id uuid references public.profiles(id) on delete cascade not null,
  photo_url text,
  caption text not null,
  created_at timestamptz default now()
);
alter table public.memory_entries enable row level security;
create policy "Anyone can read memories" on public.memory_entries for select using (true);
create policy "Authenticated users can add memories" on public.memory_entries for insert with check (auth.uid() = author_id);
create policy "Authors can delete their memories" on public.memory_entries for delete using (auth.uid() = author_id);

create table public.push_subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  subscription jsonb not null,
  created_at timestamptz default now()
);
alter table public.push_subscriptions enable row level security;
create policy "Users can manage their own subscriptions" on public.push_subscriptions for all using (auth.uid() = user_id);
