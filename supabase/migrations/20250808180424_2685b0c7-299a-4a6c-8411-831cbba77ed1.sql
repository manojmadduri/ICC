-- Add region field to customers table to support region-based filtering
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS region TEXT;