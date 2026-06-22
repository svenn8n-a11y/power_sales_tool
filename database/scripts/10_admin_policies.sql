-- Admin Policies for User Management

-- 1. Allow Admins to UPDATE profiles (e.g. change role, level)
-- Note: users can usually only update their own profile.
CREATE POLICY "Admins can update all profiles" 
ON public.profiles 
FOR UPDATE 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
)
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- 2. Allow Admins to DELETE profiles? (Activated on user request)
-- This allows deleting the public profile. 
-- Note: To delete the Auth User, we need Server Side Admin API.
CREATE POLICY "Admins can delete profiles" 
ON public.profiles 
FOR DELETE 
TO authenticated 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);
