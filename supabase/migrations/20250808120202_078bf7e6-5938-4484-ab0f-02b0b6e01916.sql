-- Create customers table to store customer data
CREATE TABLE public.customers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  address TEXT,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Create policies for customer access
CREATE POLICY "Users can view all customers" 
ON public.customers 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create customers" 
ON public.customers 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update customers" 
ON public.customers 
FOR UPDATE 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_customers_updated_at
BEFORE UPDATE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create an index for faster customer number lookups
CREATE INDEX idx_customers_customer_number ON public.customers(customer_number);

-- Generate next customer number function
CREATE OR REPLACE FUNCTION public.generate_customer_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
    next_number INTEGER;
    customer_number TEXT;
BEGIN
    -- Get the next customer number
    SELECT COALESCE(MAX(CAST(customer_number AS INTEGER)), 0) + 1
    INTO next_number
    FROM public.customers 
    WHERE customer_number ~ '^[0-9]+$';
    
    -- Format as 5-digit number
    customer_number := LPAD(next_number::TEXT, 5, '0');
    
    RETURN customer_number;
END;
$function$;