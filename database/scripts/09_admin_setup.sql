-- Admin Setup

-- 1. Add Role Column
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS role text DEFAULT 'user';

-- 2. Promote ALL existing users to Admin (Dev Mode Convenience)
-- WARNING: In production, you would only promote specific users via ID/Email
UPDATE public.profiles SET role = 'admin';

-- 3. Policy for Admin Access to Profiles (Read All)
-- Admins need to read ALL profiles to manage users
CREATE POLICY "Admins can read all profiles" 
ON public.profiles 
FOR SELECT 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- 4. Policy for Admin Access to Lessons (Edit All)
-- Admins need to edit lessons
CREATE POLICY "Admins can update lessons" 
ON public.lessons 
FOR UPDATE 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
)
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- 5. Policy for Admin Access to Lessons (Insert All)
CREATE POLICY "Admins can insert lessons" 
ON public.lessons 
FOR INSERT 
TO authenticated 
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);
