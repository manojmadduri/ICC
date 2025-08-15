-- Allow all authenticated users to read customers across all regions
-- Ensure RLS is enabled and add permissive SELECT policy

-- Enable RLS (safe if already enabled)
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Create or replace a policy that allows any authenticated user to read all customer rows
DROP POLICY IF EXISTS "All authenticated users can view customers" ON public.customers;
CREATE POLICY "All authenticated users can view customers"
ON public.customers
FOR SELECT
TO authenticated
USING (true);

-- Optional: ensure public can read minimal non-sensitive region list if needed in unauthenticated contexts
-- Commented out by default. Uncomment if you want unauthenticated access to regions only.
-- CREATE POLICY "Public can view customer regions only"
-- ON public.customers
-- FOR SELECT
-- TO anon
-- USING (true);
