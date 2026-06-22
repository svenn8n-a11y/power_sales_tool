-- Add completion tracking for DISC types
-- Requirement: Lesson is done when ALL 4 types (D, I, S, G) are visited.

ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS completed_types text[] DEFAULT '{}';

-- Ensure we can query it easily
COMMENT ON COLUMN public.user_progress.completed_types IS 'Array of DISC types (D, I, S, G) the user has completed for this lesson.';
