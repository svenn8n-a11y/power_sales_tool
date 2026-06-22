-- Fix Infinite Recursion in RLS
-- Problem: Selecting from profiles inside a profiles policy triggers the policy again.
-- Solution: Use a SECURITY DEFINER function to fetch the role without triggering RLS.

-- 1. Create Helper Function (Bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_my_claimed_role()
RETURNS text AS $$
BEGIN
  -- We query profiles directly. Since this is SECURITY DEFINER,
  -- it runs with the privileges of the creator (postgres), bypassing RLS.
  RETURN (SELECT role FROM public.profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Update Policies to use the function + Email Override
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;

-- READ
CREATE POLICY "Admins can read all profiles" 
ON public.profiles 
FOR SELECT 
TO authenticated 
USING (
  public.get_my_claimed_role() = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
  OR
  id = auth.uid() -- Users can always read their own profile
);

-- UPDATE
CREATE POLICY "Admins can update all profiles" 
ON public.profiles 
FOR UPDATE 
TO authenticated 
USING (
  public.get_my_claimed_role() = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
)
WITH CHECK (
  public.get_my_claimed_role() = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
);

-- DELETE
CREATE POLICY "Admins can delete profiles" 
ON public.profiles 
FOR DELETE 
TO authenticated 
USING (
  public.get_my_claimed_role() = 'admin'
  OR 
  (auth.jwt() ->> 'email') = 'sven.n8n@gmail.com'
);
