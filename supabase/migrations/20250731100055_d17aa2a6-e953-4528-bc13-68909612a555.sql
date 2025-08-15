-- Fix security warnings for functions with missing search_path
CREATE OR REPLACE FUNCTION public.generate_car_number(cir_number TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    car_number TEXT;
    sequence_num INTEGER;
BEGIN
    -- Get the next sequence number for this CIR
    SELECT COALESCE(MAX(CAST(SUBSTRING(car_number FROM 'CAR-' || cir_number || '-(\d+)$') AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM public.car_documents 
    WHERE cir_number = generate_car_number.cir_number;
    
    -- Generate CAR number: CAR-CIR123-001
    car_number := 'CAR-' || cir_number || '-' || LPAD(sequence_num::TEXT, 3, '0');
    
    RETURN car_number;
END;
$$;

-- Fix notification function with proper search_path
CREATE OR REPLACE FUNCTION public.notify_car_upload()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    notification_message TEXT;
    target_roles TEXT[] := ARRAY['Branch Manager', 'Quality Head', 'Sales Head', 'VP Quality', 'Plant Head'];
    role_name TEXT;
    user_record RECORD;
BEGIN
    notification_message := 'New CAR ' || NEW.car_number || ' uploaded for CIR ' || NEW.cir_number;
    
    -- Send notifications to all target roles
    FOREACH role_name IN ARRAY target_roles
    LOOP
        FOR user_record IN 
            SELECT DISTINCT user_id 
            FROM public.user_roles 
            WHERE role = role_name
        LOOP
            INSERT INTO public.notifications (user_id, title, message, type, car_id, complaint_id)
            VALUES (
                user_record.user_id::uuid,
                'New CAR Uploaded',
                notification_message,
                'car_upload',
                NEW.id,
                NEW.complaint_id
            );
        END LOOP;
    END LOOP;
    
    RETURN NEW;
END;
$$;