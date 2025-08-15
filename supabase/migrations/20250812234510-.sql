-- 1) Tighten permissions model: default-deny in has_permission and restrict management_emails read

-- Update has_permission to default to FALSE if no explicit record exists
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _module text, _action text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COALESCE(
    (SELECT allowed FROM public.user_permissions 
     WHERE user_id = _user_id AND module = _module AND action = _action),
    false
  )
$function$;

-- Replace overly permissive policy on management_emails
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'management_emails' AND policyname = 'Public can read management emails'
  ) THEN
    DROP POLICY "Public can read management emails" ON public.management_emails;
  END IF;
END $$;

-- Allow only authenticated users to read management_emails (sufficient for definer functions and app usage)
CREATE POLICY "Authenticated can read management emails"
ON public.management_emails
FOR SELECT
USING (auth.uid() IS NOT NULL);


-- 2) Integrity protections: add triggers for updated_at, branch/region protections, and automatic region/branch assignment

-- Helper to safely create a trigger (drop if exists then create)
-- Profiles
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_updated_at') THEN
    DROP TRIGGER trg_profiles_updated_at ON public.profiles;
  END IF;
  CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_prevent_branch_change') THEN
    DROP TRIGGER trg_profiles_prevent_branch_change ON public.profiles;
  END IF;
  CREATE TRIGGER trg_profiles_prevent_branch_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_branch_change();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_set_region_code_on_insert') THEN
    DROP TRIGGER trg_profiles_set_region_code_on_insert ON public.profiles;
  END IF;
  CREATE TRIGGER trg_profiles_set_region_code_on_insert
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_region_code_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_prevent_region_code_change') THEN
    DROP TRIGGER trg_profiles_prevent_region_code_change ON public.profiles;
  END IF;
  CREATE TRIGGER trg_profiles_prevent_region_code_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_region_code_change();
END $$;

-- Complaints
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_complaints_updated_at') THEN
    DROP TRIGGER trg_complaints_updated_at ON public.complaints;
  END IF;
  CREATE TRIGGER trg_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_complaints_set_branch_name') THEN
    DROP TRIGGER trg_complaints_set_branch_name ON public.complaints;
  END IF;
  CREATE TRIGGER trg_complaints_set_branch_name
  BEFORE INSERT ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.set_branch_name_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_complaints_set_region_code') THEN
    DROP TRIGGER trg_complaints_set_region_code ON public.complaints;
  END IF;
  CREATE TRIGGER trg_complaints_set_region_code
  BEFORE INSERT ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.set_region_code_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_complaints_prevent_region_code_change') THEN
    DROP TRIGGER trg_complaints_prevent_region_code_change ON public.complaints;
  END IF;
  CREATE TRIGGER trg_complaints_prevent_region_code_change
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.prevent_region_code_change();
END $$;

-- Sales Visits
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sales_visits_updated_at') THEN
    DROP TRIGGER trg_sales_visits_updated_at ON public.sales_visits;
  END IF;
  CREATE TRIGGER trg_sales_visits_updated_at
  BEFORE UPDATE ON public.sales_visits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sales_visits_set_branch_name') THEN
    DROP TRIGGER trg_sales_visits_set_branch_name ON public.sales_visits;
  END IF;
  CREATE TRIGGER trg_sales_visits_set_branch_name
  BEFORE INSERT ON public.sales_visits
  FOR EACH ROW EXECUTE FUNCTION public.set_branch_name_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sales_visits_set_region_code') THEN
    DROP TRIGGER trg_sales_visits_set_region_code ON public.sales_visits;
  END IF;
  CREATE TRIGGER trg_sales_visits_set_region_code
  BEFORE INSERT ON public.sales_visits
  FOR EACH ROW EXECUTE FUNCTION public.set_region_code_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sales_visits_prevent_region_code_change') THEN
    DROP TRIGGER trg_sales_visits_prevent_region_code_change ON public.sales_visits;
  END IF;
  CREATE TRIGGER trg_sales_visits_prevent_region_code_change
  BEFORE UPDATE ON public.sales_visits
  FOR EACH ROW EXECUTE FUNCTION public.prevent_region_code_change();
END $$;

-- Customers
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_customers_updated_at') THEN
    DROP TRIGGER trg_customers_updated_at ON public.customers;
  END IF;
  CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_customers_set_region_code') THEN
    DROP TRIGGER trg_customers_set_region_code ON public.customers;
  END IF;
  CREATE TRIGGER trg_customers_set_region_code
  BEFORE INSERT ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_region_code_on_insert();
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_customers_prevent_region_code_change') THEN
    DROP TRIGGER trg_customers_prevent_region_code_change ON public.customers;
  END IF;
  CREATE TRIGGER trg_customers_prevent_region_code_change
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.prevent_region_code_change();
END $$;

-- Car Documents
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_car_documents_updated_at') THEN
    DROP TRIGGER trg_car_documents_updated_at ON public.car_documents;
  END IF;
  CREATE TRIGGER trg_car_documents_updated_at
  BEFORE UPDATE ON public.car_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

-- User permissions
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_user_permissions_updated_at') THEN
    DROP TRIGGER trg_user_permissions_updated_at ON public.user_permissions;
  END IF;
  CREATE TRIGGER trg_user_permissions_updated_at
  BEFORE UPDATE ON public.user_permissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

-- User roles
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_user_roles_updated_at') THEN
    DROP TRIGGER trg_user_roles_updated_at ON public.user_roles;
  END IF;
  CREATE TRIGGER trg_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

-- Notifications
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_notifications_updated_at') THEN
    DROP TRIGGER trg_notifications_updated_at ON public.notifications;
  END IF;
  CREATE TRIGGER trg_notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;

-- Customers staging
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_customers_staging_updated_at') THEN
    DROP TRIGGER trg_customers_staging_updated_at ON public.customers_staging;
  END IF;
  CREATE TRIGGER trg_customers_staging_updated_at
  BEFORE UPDATE ON public.customers_staging
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
END $$;