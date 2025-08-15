-- Add INSERT policy for regional users to complaints table
CREATE POLICY "complaints regional insert" 
ON public.complaints 
FOR INSERT 
WITH CHECK (
  (current_role() = 'regional'::text) 
  AND (lower(region_code) = lower(current_region()))
);