-- Fix management_emails policy to avoid user_metadata reference
DROP POLICY IF EXISTS "Only management can modify management emails" ON public.management_emails;
CREATE POLICY "Only management can modify management emails"
ON public.management_emails
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');

-- Enable RLS for customers_staging and restrict to management
ALTER TABLE public.customers_staging ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "customers_staging management all" ON public.customers_staging;
CREATE POLICY "customers_staging management all"
ON public.customers_staging
FOR ALL
USING (public.current_role() = 'management')
WITH CHECK (public.current_role() = 'management');
