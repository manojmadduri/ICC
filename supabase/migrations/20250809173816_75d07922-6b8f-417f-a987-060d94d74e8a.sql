-- Add branch_name columns where needed
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS branch_name text;
ALTER TABLE public.sales_visits ADD COLUMN IF NOT EXISTS branch_name text;

-- Function to get a user's branch from profiles
CREATE OR REPLACE FUNCTION public.get_user_branch(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT branch_name FROM public.profiles WHERE user_id = _user_id LIMIT 1
$$;

-- Function to check if user is management
CREATE OR REPLACE FUNCTION public.is_management(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('Sales Head','CEO','VP Quality','HR Head','Quality Head','Plant Head')
  )
$$;

-- Trigger function to auto-fill branch_name on insert
CREATE OR REPLACE FUNCTION public.set_branch_name_on_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.branch_name IS NULL THEN
    NEW.branch_name := public.get_user_branch(auth.uid());
  END IF;
  RETURN NEW;
END;
$$;

-- Triggers for complaints and sales_visits
DROP TRIGGER IF EXISTS set_branch_name_on_insert_complaints ON public.complaints;
CREATE TRIGGER set_branch_name_on_insert_complaints
BEFORE INSERT ON public.complaints
FOR EACH ROW
EXECUTE FUNCTION public.set_branch_name_on_insert();

DROP TRIGGER IF EXISTS set_branch_name_on_insert_sales_visits ON public.sales_visits;
CREATE TRIGGER set_branch_name_on_insert_sales_visits
BEFORE INSERT ON public.sales_visits
FOR EACH ROW
EXECUTE FUNCTION public.set_branch_name_on_insert();

-- Update handle_new_user to include branch_name from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, email, branch_name)
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data ->> 'first_name', 
    NEW.raw_user_meta_data ->> 'last_name',
    NEW.email,
    NEW.raw_user_meta_data ->> 'branch_name'
  );
  RETURN NEW;
END;
$function$;

-- Complaints policies
DROP POLICY IF EXISTS "Allow all operations on complaints" ON public.complaints;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Complaints select by branch or management" ON public.complaints
FOR SELECT USING (
  public.is_management(auth.uid()) OR branch_name = public.get_user_branch(auth.uid())
);

CREATE POLICY "Complaints insert own branch" ON public.complaints
FOR INSERT WITH CHECK (
  branch_name = public.get_user_branch(auth.uid())
);

CREATE POLICY "Complaints update own branch or management" ON public.complaints
FOR UPDATE USING (
  public.is_management(auth.uid()) OR branch_name = public.get_user_branch(auth.uid())
) WITH CHECK (
  public.is_management(auth.uid()) OR branch_name = public.get_user_branch(auth.uid())
);

CREATE POLICY "Complaints delete own branch or management" ON public.complaints
FOR DELETE USING (
  public.is_management(auth.uid()) OR branch_name = public.get_user_branch(auth.uid())
);

-- Sales visits policies
DROP POLICY IF EXISTS "Allow all operations on sales_visits" ON public.sales_visits;
ALTER TABLE public.sales_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sales visits select by branch or management" ON public.sales_visits
FOR SELECT USING (
  public.is_management(auth.uid()) OR branch_name = public.get_user_branch(auth.uid())
);

CREATE POLICY "Sales visits insert own branch" ON public.sales_visits
FOR INSERT WITH CHECK (
  branch_name = public.get_user_branch(auth.uid())
);
-- Note: no UPDATE/DELETE policies => edits are disallowed after submission
