-- Create user roles table for notification targets
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role TEXT NOT NULL,
  branch_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create policy for user roles
CREATE POLICY "Users can view all roles" 
ON public.user_roles 
FOR SELECT 
USING (true);

-- Create CAR documents table
CREATE TABLE public.car_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  car_number TEXT NOT NULL UNIQUE,
  cir_number TEXT NOT NULL,
  complaint_id UUID REFERENCES public.complaints(id),
  document_url TEXT NOT NULL,
  document_name TEXT NOT NULL,
  uploaded_by TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.car_documents ENABLE ROW LEVEL SECURITY;

-- Create policies for CAR documents
CREATE POLICY "Users can view all CAR documents" 
ON public.car_documents 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert CAR documents" 
ON public.car_documents 
FOR INSERT 
WITH CHECK (true);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'car_upload',
  car_id UUID REFERENCES public.car_documents(id),
  complaint_id UUID REFERENCES public.complaints(id),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (user_id::text = auth.uid()::text);

CREATE POLICY "System can insert notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (user_id::text = auth.uid()::text);

-- Create storage bucket for CAR documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('car-documents', 'car-documents', true);

-- Create storage policies for CAR documents
CREATE POLICY "CAR documents are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'car-documents');

CREATE POLICY "Users can upload CAR documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'car-documents');

-- Create function to auto-generate CAR number
CREATE OR REPLACE FUNCTION public.generate_car_number(cir_number TEXT)
RETURNS TEXT
LANGUAGE plpgsql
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

-- Create function to trigger notifications when CAR is uploaded
CREATE OR REPLACE FUNCTION public.notify_car_upload()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Create trigger for CAR upload notifications
CREATE TRIGGER trigger_notify_car_upload
    AFTER INSERT ON public.car_documents
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_car_upload();

-- Add indexes for better performance
CREATE INDEX idx_car_documents_cir_number ON public.car_documents(cir_number);
CREATE INDEX idx_car_documents_car_number ON public.car_documents(car_number);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);