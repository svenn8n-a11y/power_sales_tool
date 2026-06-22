-- Enable Read Access for Lessons
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Lessons" ON public.lessons;

CREATE POLICY "Public Read Lessons"
ON public.lessons
FOR SELECT
TO authenticated, anon
USING (true);

-- Ensure Profiles are readable too
DROP POLICY IF EXISTS "Reading own profile" ON public.profiles;
CREATE POLICY "Reading own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);
