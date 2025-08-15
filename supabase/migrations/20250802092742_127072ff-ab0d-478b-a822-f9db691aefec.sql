-- Update the user roles enum to include all required roles
DROP TYPE IF EXISTS public.app_role CASCADE;
CREATE TYPE public.app_role AS ENUM (
  'admin',
  'ceo', 
  'sales_head',
  'vp_quality',
  'quality_head',
  'vp_sales_south',
  'vp_sales_north',
  'sales_team',
  'quality_team',
  'hr_head',
  'technologist_north',
  'technologist_south',
  'plant_head',
  'production_head'
);

-- Add password change tracking
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT now();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE;

-- Create user permissions table
CREATE TABLE IF NOT EXISTS public.user_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  allowed BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, module, action)
);

-- Enable RLS on user_permissions
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- Create policies for user_permissions
CREATE POLICY "Admins can manage all permissions" 
ON public.user_permissions 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Users can view their own permissions" 
ON public.user_permissions 
FOR SELECT 
USING (user_id = auth.uid());

-- Update user_roles table to use the new enum
ALTER TABLE public.user_roles DROP COLUMN IF EXISTS role_enum;
ALTER TABLE public.user_roles ADD COLUMN role_enum public.app_role DEFAULT 'sales_team';

-- Create function to check user permissions
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _module text, _action text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT allowed FROM public.user_permissions 
     WHERE user_id = _user_id AND module = _module AND action = _action),
    true -- Default to true if no specific permission is set
  )
$$;

-- Create function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Update the assign_default_role function to use new roles
CREATE OR REPLACE FUNCTION public.assign_default_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    -- Assign admin role if this is the first user (admin setup)
    IF (SELECT COUNT(*) FROM auth.users) = 1 THEN
        INSERT INTO public.user_roles (user_id, role, role_enum, branch_name)
        VALUES (NEW.id, 'admin', 'admin', 'Head Office');
    ELSE
        -- Assign default sales_team role for other users
        INSERT INTO public.user_roles (user_id, role, role_enum)
        VALUES (NEW.id, 'sales_team', 'sales_team');
    END IF;
    RETURN NEW;
END;
$$;

-- Add trigger for updated_at on user_permissions
CREATE TRIGGER update_user_permissions_updated_at
BEFORE UPDATE ON public.user_permissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();