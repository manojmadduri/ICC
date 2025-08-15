-- Create helper functions to avoid using user_metadata in RLS
CREATE OR REPLACE FUNCTION public.current_role()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  SELECT CASE
    WHEN public.is_icc_management_email() OR public.is_management(auth.uid()) THEN 'management'
    ELSE 'regional'
  END
$fn$;

CREATE OR REPLACE FUNCTION public.current_region()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  SELECT CASE
    WHEN public.current_role() = 'management' THEN 'all'
    ELSE COALESCE(public.get_selected_branch(auth.uid()), public.get_user_branch(auth.uid()))
  END
$fn$;

-- Recreate policies to use the functions above
-- Customers
DROP POLICY IF EXISTS "customers management all" ON public.customers;
DROP POLICY IF EXISTS "customers regional read" ON public.customers;
DROP POLICY IF EXISTS "customers regional update" ON public.customers;

CREATE POLICY "customers management all"
ON public.customers
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');

CREATE POLICY "customers regional read"
ON public.customers
FOR SELECT
USING (public.current_role() = 'regional' AND region = public.current_region());

CREATE POLICY "customers regional update"
ON public.customers
FOR UPDATE
USING (public.current_role() = 'regional' AND region = public.current_region())
WITH CHECK (region = public.current_region());

-- Sales visits
DROP POLICY IF EXISTS "sales_visits management all" ON public.sales_visits;
DROP POLICY IF EXISTS "sales_visits regional read" ON public.sales_visits;
DROP POLICY IF EXISTS "sales_visits regional update" ON public.sales_visits;

CREATE POLICY "sales_visits management all"
ON public.sales_visits
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');

CREATE POLICY "sales_visits regional read"
ON public.sales_visits
FOR SELECT
USING (public.current_role() = 'regional' AND branch_name = public.current_region());

CREATE POLICY "sales_visits regional update"
ON public.sales_visits
FOR UPDATE
USING (public.current_role() = 'regional' AND branch_name = public.current_region())
WITH CHECK (branch_name = public.current_region());

-- Complaints
DROP POLICY IF EXISTS "complaints management all" ON public.complaints;
DROP POLICY IF EXISTS "complaints regional read" ON public.complaints;
DROP POLICY IF EXISTS "complaints regional update" ON public.complaints;

CREATE POLICY "complaints management all"
ON public.complaints
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');

CREATE POLICY "complaints regional read"
ON public.complaints
FOR SELECT
USING (public.current_role() = 'regional' AND branch_name = public.current_region());

CREATE POLICY "complaints regional update"
ON public.complaints
FOR UPDATE
USING (public.current_role() = 'regional' AND branch_name = public.current_region())
WITH CHECK (branch_name = public.current_region());

-- CAR documents (enforce via related complaint branch)
DROP POLICY IF EXISTS "car_documents management all" ON public.car_documents;
DROP POLICY IF EXISTS "car_documents regional read" ON public.car_documents;
DROP POLICY IF EXISTS "car_documents regional update" ON public.car_documents;

CREATE POLICY "car_documents management all"
ON public.car_documents
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');

CREATE POLICY "car_documents regional read"
ON public.car_documents
FOR SELECT
USING (
  public.current_role() = 'regional' AND EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = public.current_region()
  )
);

CREATE POLICY "car_documents regional update"
ON public.car_documents
FOR UPDATE
USING (
  public.current_role() = 'regional' AND EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = public.current_region()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = public.current_region()
  )
);
