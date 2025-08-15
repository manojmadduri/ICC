-- 1) Management emails table
CREATE TABLE IF NOT EXISTS public.management_emails (
  email text PRIMARY KEY
);

ALTER TABLE public.management_emails ENABLE ROW LEVEL SECURITY;

-- Allow anyone (including anon) to read the list so signup can check it
DROP POLICY IF EXISTS "Public can read management emails" ON public.management_emails;
CREATE POLICY "Public can read management emails"
ON public.management_emails
FOR SELECT
USING (true);

-- Only management can modify the list
DROP POLICY IF EXISTS "Only management can modify management emails" ON public.management_emails;
CREATE POLICY "Only management can modify management emails"
ON public.management_emails
FOR ALL
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management')
WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management');

-- Seed with provided emails (idempotent)
INSERT INTO public.management_emails (email)
SELECT e FROM (VALUES
  ('quality@cardindia.com'),
  ('apal@cardindia.com'),
  ('ceo@cardindia.com'),
  ('hrhead@cardindia.com'),
  ('saleshead@cardindia.com'),
  ('planthead@cardindia.com'),
  ('quality.icchp@cardindia.com'),
  ('itech@cardindia.com'),
  ('iccdel@cardindia.com')
) AS t(e)
ON CONFLICT (email) DO NOTHING;

-- 2) Update is_icc_management_email() to read from the table
CREATE OR REPLACE FUNCTION public.is_icc_management_email()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH email AS (
    SELECT lower((auth.jwt() ->> 'email')) AS e
  )
  SELECT EXISTS (
    SELECT 1 FROM public.management_emails me
    JOIN email ON me.email = email.e
  )
$function$;

-- 3) Simplified RLS using JWT claims (role, region)
-- Customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Drop legacy policies that conflict
DROP POLICY IF EXISTS "All authenticated users can view customers" ON public.customers;
DROP POLICY IF EXISTS "Customers insert own branch or management or email (auth only)" ON public.customers;
DROP POLICY IF EXISTS "Customers update own branch or management or email (auth only)" ON public.customers;

-- Management: full access
CREATE POLICY "customers management all"
ON public.customers
FOR ALL
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management')
WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management');

-- Regional: read/update only within region (customers.region)
CREATE POLICY "customers regional read"
ON public.customers
FOR SELECT
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (region = (auth.jwt() -> 'user_metadata' ->> 'region')));

CREATE POLICY "customers regional update"
ON public.customers
FOR UPDATE
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (region = (auth.jwt() -> 'user_metadata' ->> 'region')))
WITH CHECK (region = (auth.jwt() -> 'user_metadata' ->> 'region'));

-- Prevent region change by regional users via WITH CHECK; management policy already covers management.

-- Sales visits (uses branch_name as region)
ALTER TABLE public.sales_visits ENABLE ROW LEVEL SECURITY;

-- Drop legacy policies
DROP POLICY IF EXISTS "Sales visits insert with module and branch logic" ON public.sales_visits;
DROP POLICY IF EXISTS "Sales visits select with module and branch logic" ON public.sales_visits;

-- Management full
CREATE POLICY "sales_visits management all"
ON public.sales_visits
FOR ALL
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management')
WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management');

-- Regional: select/update only in their region
CREATE POLICY "sales_visits regional read"
ON public.sales_visits
FOR SELECT
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')));

CREATE POLICY "sales_visits regional update"
ON public.sales_visits
FOR UPDATE
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')))
WITH CHECK (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region'));

-- Complaints (uses branch_name)
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Drop legacy policies
DROP POLICY IF EXISTS "Complaints delete with module and branch logic" ON public.complaints;
DROP POLICY IF EXISTS "Complaints insert with module and branch logic" ON public.complaints;
DROP POLICY IF EXISTS "Complaints select with module and branch logic" ON public.complaints;
DROP POLICY IF EXISTS "Complaints update with module and branch logic" ON public.complaints;

-- Management full
CREATE POLICY "complaints management all"
ON public.complaints
FOR ALL
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management')
WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management');

-- Regional read/update
CREATE POLICY "complaints regional read"
ON public.complaints
FOR SELECT
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')));

CREATE POLICY "complaints regional update"
ON public.complaints
FOR UPDATE
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'regional' AND (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')))
WITH CHECK (branch_name = (auth.jwt() -> 'user_metadata' ->> 'region'));

-- CAR documents: region via related complaint
ALTER TABLE public.car_documents ENABLE ROW LEVEL SECURITY;

-- Drop legacy policies
DROP POLICY IF EXISTS "CAR insert only by ICC Management" ON public.car_documents;
DROP POLICY IF EXISTS "CAR select with module and branch logic" ON public.car_documents;
DROP POLICY IF EXISTS "CAR update with module and branch logic" ON public.car_documents;

-- Management full
CREATE POLICY "car_documents management all"
ON public.car_documents
FOR ALL
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management')
WITH CHECK ((auth.jwt() -> 'user_metadata' ->> 'role') = 'management');

-- Regional read/update if complaint branch matches token region
CREATE POLICY "car_documents regional read"
ON public.car_documents
FOR SELECT
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'regional'
  AND EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')
  )
);

CREATE POLICY "car_documents regional update"
ON public.car_documents
FOR UPDATE
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'regional'
  AND EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.complaint_number = car_documents.cir_number
      AND c.branch_name = (auth.jwt() -> 'user_metadata' ->> 'region')
  )
);

-- Notifications: keep existing policies (they already use management predicate);
-- user_roles, user_permissions: leave as-is for now, but app will rely on JWT role/region.
