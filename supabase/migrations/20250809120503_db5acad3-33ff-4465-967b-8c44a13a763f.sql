-- Remove the existing unique constraint on customer_number alone
ALTER TABLE public.customers DROP CONSTRAINT IF EXISTS customers_customer_number_key;

-- Add a unique constraint on customer_number and region combination
ALTER TABLE public.customers ADD CONSTRAINT customers_customer_number_region_key UNIQUE (customer_number, region);