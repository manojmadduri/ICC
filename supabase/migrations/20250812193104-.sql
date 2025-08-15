-- Make customer list visible to all authenticated users by removing restrictive SELECT policy

-- Drop the restrictive SELECT policy that limited rows by branch
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'customers' AND policyname = 'Customers select by branch or management or email (auth only)'
  ) THEN
    DROP POLICY "Customers select by branch or management or email (auth only)" ON public.customers;
  END IF;
END $$;

-- Ensure a permissive SELECT policy exists for authenticated users
DROP POLICY IF EXISTS "All authenticated users can view customers" ON public.customers;
CREATE POLICY "All authenticated users can view customers"
ON public.customers
FOR SELECT
TO authenticated
USING (true);
