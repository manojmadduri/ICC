-- Create function to generate CIR number
CREATE OR REPLACE FUNCTION public.generate_cir_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    current_year_month TEXT;
    next_sequence INTEGER;
    cir_number TEXT;
BEGIN
    -- Get current year and month in YYYYMM format
    current_year_month := to_char(CURRENT_DATE, 'YYYYMM');
    
    -- Get the next sequence number for this month
    SELECT COALESCE(MAX(CAST(SUBSTRING(complaint_number FROM 'CIR-' || current_year_month || '-(\d+)$') AS INTEGER)), 0) + 1
    INTO next_sequence
    FROM public.complaints 
    WHERE complaint_number LIKE 'CIR-' || current_year_month || '-%';
    
    -- Generate CIR number: CIR-YYYYMM-0001
    cir_number := 'CIR-' || current_year_month || '-' || LPAD(next_sequence::TEXT, 4, '0');
    
    RETURN cir_number;
END;
$function$