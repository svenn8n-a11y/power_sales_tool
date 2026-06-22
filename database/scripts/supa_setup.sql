-- SUPABASE SETUP SCRIPT
-- Run this in your Supabase SQL Editor

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Profiles Table (extends Auth)
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  username text unique,
  role varchar(20) default 'user', -- 'admin'
  avatar_url text,
  
  -- Gamification Stats
  xp_total int default 0,
  current_level int default 1, 
  streak_current int default 0,
  last_active_at timestamptz,
  
  -- Profiling
  vark_primary varchar(20), 
  vark_scores jsonb,
  disg_primary varchar(20), -- NEU: Dominant, Initiativ, Stetig, Gewissenhaft
  disg_scores jsonb, -- {"D": 10, "I": 2, ...}
  target_industry varchar(100),
  
  created_at timestamptz default now()
);

-- 3. Objections Master
create table public.objections_master (
  id varchar(10) primary key, 
  title text not null,
  category varchar(50),
  difficulty_level int default 1,
  base_content jsonb
);

-- 4. Adaptive Content
create table public.adaptive_content (
  id uuid primary key default uuid_generate_v4(),
  objection_id varchar(10) references public.objections_master(id),
  learning_style varchar(20), 
  industry_context varchar(100), 
  content_type varchar(20), 
  payload text,
  media_url text,
  created_at timestamptz default now()
);

-- 5. Progress
create table public.user_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  objection_id varchar(10) references public.objections_master(id),
  mastery_score int default 0,
  last_review_at timestamptz,
  next_review_at timestamptz,
  times_correct int default 0,
  times_incorrect int default 0
);

-- 6. SQL Trigger for New User Profile
-- Automatically creates a profile entry when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 7. Enable RLS (Security)
alter table profiles enable row level security;
alter table objections_master enable row level security;
alter table adaptive_content enable row level security;
alter table user_progress enable row level security;

-- Public Read Policies (Simplified for Start)
create policy "Public profiles are viewable by everyone" on profiles for select using ( true );
create policy "Users can insert their own profile" on profiles for insert with check ( auth.uid() = id );
create policy "Users can update own profile" on profiles for update using ( auth.uid() = id );

create policy "Objections are viewable by everyone" on objections_master for select using ( true );
create policy "Adaptive Content is viewable by everyone" on adaptive_content for select using ( true );

-- 8. Assessments (Tests)
create table public.assessments (
  id uuid primary key default uuid_generate_v4(),
  level_required int, 
  questions jsonb, 
  passing_score int default 80,
  created_at timestamptz default now()
);

create table public.user_assessments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  assessment_id uuid references public.assessments(id),
  score int,
  passed boolean default false,
  completed_at timestamptz default now()
);

-- 9. Badges
create table public.badges (
  id varchar(50) primary key, 
  name text,
  description text,
  icon_url text,
  xp_reward int
);

create table public.user_badges (
  user_id uuid references public.profiles(id),
  badge_id varchar(50) references public.badges(id),
  awarded_at timestamptz default now(),
  primary key (user_id, badge_id)
);

-- 10. Weakness Reports
create table public.weakness_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id),
  generated_at timestamptz default now(),
  analysis_json jsonb 
);

-- Enable RLS for new tables
alter table assessments enable row level security;
alter table user_assessments enable row level security;
alter table badges enable row level security;
alter table user_badges enable row level security;
alter table weakness_reports enable row level security;

