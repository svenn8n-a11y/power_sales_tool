-- 1. Ensure Columns Exist
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS level integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS stage text DEFAULT 'intro',
ADD COLUMN IF NOT EXISTS category text DEFAULT 'Mindset & Grundlagen';

-- 2. Migrate Data (Force Update)
UPDATE public.lessons SET level = 1, stage = 'intro', category = 'Mindset & Grundlagen' WHERE slug LIKE 'P00%';
UPDATE public.lessons SET level = 2, stage = 'pitch', category = 'Eröffnung & Analyse' WHERE slug >= 'P010' AND slug <= 'P025';
UPDATE public.lessons SET level = 3, stage = 'objection', category = 'Einwände & Vorbehalte' WHERE slug >= 'P026' AND slug <= 'P099';
UPDATE public.lessons SET level = 4, stage = 'closing', category = 'Closing & Spezialfälle' WHERE slug >= 'P100';

-- 3. Fallback for any unclassified
UPDATE public.lessons SET level = 3, stage = 'objection' WHERE level IS NULL;

-- 4. Fix RLS (Just in case)
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Lessons" ON public.lessons;
CREATE POLICY "Public Read Lessons" ON public.lessons FOR SELECT TO authenticated, anon USING (true);

-- 5. Fix Profiles RLS
DROP POLICY IF EXISTS "Reading own profile" ON public.profiles;
CREATE POLICY "Reading own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
