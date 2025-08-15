-- Create admin user role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'employee');

-- Add the role enum column to existing user_roles table
ALTER TABLE public.user_roles 
ADD COLUMN role_enum app_role DEFAULT 'employee';

-- Update existing roles to use the enum
UPDATE public.user_roles SET role_enum = 'admin' WHERE role = 'admin';
UPDATE public.user_roles SET role_enum = 'manager' WHERE role = 'manager';
UPDATE public.user_roles SET role_enum = 'employee' WHERE role = 'employee';

-- Add RLS policy for admin management
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur 
        WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
);

-- Create function to assign role to new users
CREATE OR REPLACE FUNCTION public.assign_default_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Assign admin role if this is the first user (admin setup)
    IF (SELECT COUNT(*) FROM auth.users) = 1 THEN
        INSERT INTO public.user_roles (user_id, role, branch_name)
        VALUES (NEW.id, 'admin', 'Head Office');
    ELSE
        -- Assign default employee role for other users
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'employee');
    END IF;
    RETURN NEW;
END;
$$;

-- Create trigger for automatic role assignment
CREATE TRIGGER on_auth_user_created_assign_role
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.assign_default_role();

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id AND role = _role
    )
$$;