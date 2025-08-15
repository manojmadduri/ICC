-- Allow regional users to INSERT into sales_visits for their own branch
-- and keep existing management/other policies intact

-- Ensure RLS is enabled (idempotent)
ALTER TABLE public.sales_visits ENABLE ROW LEVEL SECURITY;

-- Create INSERT policy for regional users (idempotent-safe: drop if exists then create)
DROP POLICY IF EXISTS "sales_visits regional insert" ON public.sales_visits;
CREATE POLICY "sales_visits regional insert"
ON public.sales_visits
FOR INSERT
WITH CHECK (
  public.current_role() = 'regional' AND branch_name = public.current_region()
);

-- Optional: make sure UPDATE policy exists (do not change if already present)
-- Note: We won't alter existing policies to avoid side-effects
