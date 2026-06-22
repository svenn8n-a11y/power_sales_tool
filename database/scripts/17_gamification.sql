-- 17_gamification.sql (Revised)
-- Clean Setup for Badges and Streaks

-- 0. CLEANUP (Drop old tables to avoid conflicts)
drop table if exists user_badges cascade;
drop table if exists badges cascade;
drop table if exists user_streaks cascade;

-- 1. Badges Table
create table badges (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  category text default 'general',
  xp_reward int default 50,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. User Badges (Earned)
create table user_badges (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  badge_id text references badges(id) on delete cascade not null,
  earned_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, badge_id)
);

-- 3. User Streaks
create table user_streaks (
  user_id uuid references auth.users(id) on delete cascade primary key, -- user_id is the primary key for 1:1 relation
  current_streak int default 0,
  max_streak int default 0,
  last_activity_date date default CURRENT_DATE,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Policies
alter table badges enable row level security;
alter table user_badges enable row level security;
alter table user_streaks enable row level security;

create policy "Badges are viewable by everyone" on badges for select using (true);
create policy "Users can view own badges" on user_badges for select using (auth.uid() = user_id);
create policy "Users can view own streak" on user_streaks for select using (auth.uid() = user_id);
create policy "Users can update own streak" on user_streaks for update using (auth.uid() = user_id);
create policy "Users can insert own streak" on user_streaks for insert with check (auth.uid() = user_id);

-- 5. Seed Data
insert into badges (id, name, description, icon, category, xp_reward) values
('first_login', 'Newcomer', 'Dein erster Login im Training Center.', 'User', 'general', 50),
('streak_3', 'Feuer und Flamme', 'Lerne 3 Tage in Folge.', 'Flame', 'general', 100),
('level_1_master', 'Typ-Versteher', 'Schließe Level 1 komplett ab.', 'Brain', 'learning', 200)
on conflict (id) do nothing;
