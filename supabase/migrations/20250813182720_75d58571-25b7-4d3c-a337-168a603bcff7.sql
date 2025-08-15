-- Add expected_sales_value column to sales_visits table
ALTER TABLE public.sales_visits ADD COLUMN expected_sales_value NUMERIC;

-- Add comment for the new column
COMMENT ON COLUMN public.sales_visits.expected_sales_value IS 'Expected sales value for the visit report';