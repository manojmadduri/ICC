
-- Fix RLS policies to allow management emails to see all data across branches

-- Update sales_visits to allow management/quality emails to see all branches
DROP POLICY IF EXISTS "Sales visits select with module and branch logic" ON public.sales_visits;
CREATE POLICY "Sales visits select with module and branch logic"
ON public.sales_visits
FOR SELECT
TO authenticated
USING (
  has_permission(auth.uid(), 'sales'::text, 'access'::text) AND 
  (can_access_all_branches(auth.uid()) OR (branch_name = get_user_branch(auth.uid())))
);

-- Update complaints to allow management/quality emails to see all branches  
DROP POLICY IF EXISTS "Complaints select with module and branch logic" ON public.complaints;
CREATE POLICY "Complaints select with module and branch logic"
ON public.complaints
FOR SELECT
TO authenticated
USING (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (can_access_all_branches(auth.uid()) OR (branch_name = get_user_branch(auth.uid())))
);

-- Update CAR documents to allow management/quality emails to see all branches
DROP POLICY IF EXISTS "CAR select with module and branch logic" ON public.car_documents;
CREATE POLICY "CAR select with module and branch logic"
ON public.car_documents
FOR SELECT
TO authenticated
USING (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (EXISTS ( 
    SELECT 1 FROM complaints c
    WHERE c.complaint_number = car_documents.cir_number AND 
    (can_access_all_branches(auth.uid()) OR (c.branch_name = get_user_branch(auth.uid())))
  ))
);

-- Also update the corresponding UPDATE policies to be consistent
DROP POLICY IF EXISTS "Complaints update with module and branch logic" ON public.complaints;
CREATE POLICY "Complaints update with module and branch logic"
ON public.complaints
FOR UPDATE
TO authenticated
USING (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (can_access_all_branches(auth.uid()) OR (branch_name = get_user_branch(auth.uid())))
)
WITH CHECK (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (can_access_all_branches(auth.uid()) OR (branch_name = get_user_branch(auth.uid())))
);

DROP POLICY IF EXISTS "CAR update with module and branch logic" ON public.car_documents;
CREATE POLICY "CAR update with module and branch logic"
ON public.car_documents
FOR UPDATE
TO authenticated
USING (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (EXISTS ( 
    SELECT 1 FROM complaints c
    WHERE c.complaint_number = car_documents.cir_number AND 
    (can_access_all_branches(auth.uid()) OR (c.branch_name = get_user_branch(auth.uid())))
  ))
)
WITH CHECK (
  has_permission(auth.uid(), 'complaints'::text, 'access'::text) AND 
  (EXISTS ( 
    SELECT 1 FROM complaints c
    WHERE c.complaint_number = car_documents.cir_number AND 
    (can_access_all_branches(auth.uid()) OR (c.branch_name = get_user_branch(auth.uid())))
  ))
);
