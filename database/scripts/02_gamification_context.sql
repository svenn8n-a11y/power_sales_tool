-- Migrate Profiles for Gamification & Context

-- 1. Gamification Columns
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS xp integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS level integer DEFAULT 1;

-- 2. Context Columns
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS industry text DEFAULT 'Workwear',
ADD COLUMN IF NOT EXISTS product_details jsonb DEFAULT '{}'::jsonb;

-- 3. Update RLS (ensure users can update their own profile context)
-- (Existing policies usually cover 'update' based on ID, but good to verify)
