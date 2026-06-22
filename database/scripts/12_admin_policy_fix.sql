-- Fix Admin Policies using Email (The Ultimate Override)

-- 1. Drop old policies to be safe (and avoid conflicts)
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;

-- 2. Create new robust policies checking Role OR specific Email
-- Note: auth.jwt() ->> 'email' is secure and comes from Supabase Auth.

-- READ ALL
CREATE POLICY "Admins can read all profiles" 
ON public.profiles 
FOR SELECT 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
);

-- UPDATE ALL
CREATE POLICY "Admins can update all profiles" 
ON public.profiles 
FOR UPDATE 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
)
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
);

-- DELETE ALL
CREATE POLICY "Admins can delete profiles" 
ON public.profiles 
FOR DELETE 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
);
