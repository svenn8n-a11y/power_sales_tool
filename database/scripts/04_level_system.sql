-- Add Levels and Stages to Lessons

ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS level integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS stage text DEFAULT 'objection'; -- 'intro', 'pitch', 'objection', 'closing'

-- Create categories/stages mapping if needed (optional, or just use Enum)
-- Update existing lessons to distribute them somewhat evenly for testing
UPDATE public.lessons SET level = 1, stage = 'intro' WHERE slug LIKE 'P00%';
UPDATE public.lessons SET level = 2, stage = 'pitch' WHERE slug LIKE 'P01%';
UPDATE public.lessons SET level = 3, stage = 'objection' WHERE slug LIKE 'P02%' OR slug LIKE 'P03%';
UPDATE public.lessons SET level = 4, stage = 'closing' WHERE slug LIKE 'P1%';

-- Create User Progress Table for Unlocking
CREATE TABLE IF NOT EXISTS public.user_level_progress (
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    current_level integer DEFAULT 1,
    unlocked_types text[] DEFAULT ARRAY['D'], -- Start with D, unlock I, S, G
    xp_total integer DEFAULT 0
);

ALTER TABLE public.user_level_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own progress" ON public.user_level_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.user_level_progress
    FOR UPDATE USING (auth.uid() = user_id);
