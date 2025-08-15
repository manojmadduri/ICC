-- Add additional location fields to customers table for better auto-fill functionality
ALTER TABLE public.customers ADD COLUMN city text;
ALTER TABLE public.customers ADD COLUMN postal_code text;
ALTER TABLE public.customers ADD COLUMN state text;
ALTER TABLE public.customers ADD COLUMN country text DEFAULT 'INDIA';