-- Add 'content' column for Deep Learning Data
-- This stores the structured Markdown sections (Psychology, Framework, Metrics)

ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS content jsonb DEFAULT '{}'::jsonb;

-- Also ensure 'category' exists (it should, but just to be safe)
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS category text;

-- Add comment
COMMENT ON COLUMN public.lessons.content IS 'Stores extended lesson content like Psychology, Frameworks, Metrics and source texts.';
