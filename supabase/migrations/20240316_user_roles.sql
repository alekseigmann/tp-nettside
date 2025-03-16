-- Create a table to store user roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on the user_roles table
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create policies for the user_roles table
-- Users can read their own role
CREATE POLICY "Users can read their own role" ON public.user_roles
  FOR SELECT USING (auth.uid() = id);

-- Only admins can update roles
CREATE POLICY "Only admins can update roles" ON public.user_roles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.user_roles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can insert new roles
CREATE POLICY "Only admins can insert roles" ON public.user_roles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create a function to get the current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
DECLARE
  current_role TEXT;
BEGIN
  SELECT role INTO current_role FROM public.user_roles WHERE id = auth.uid();
  RETURN current_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger to automatically add new users to the user_roles table
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_roles (id, role)
  VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create a function to add custom claims to the JWT
CREATE OR REPLACE FUNCTION auth.jwt_custom_claims(jwt jsonb)
RETURNS jsonb AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Get the user's role from the user_roles table
  SELECT role INTO user_role FROM public.user_roles WHERE id = (jwt ->> 'sub')::UUID;
  
  -- If no role found, default to 'user'
  IF user_role IS NULL THEN
    user_role := 'user';
  END IF;
  
  -- Add the role to the JWT
  RETURN jsonb_build_object(
    'role', user_role,
    'app_metadata', jsonb_build_object(
      'role', user_role
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to promote a user to admin (to be called by a superuser or existing admin)
CREATE OR REPLACE FUNCTION public.promote_to_admin(user_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.user_roles (id, role)
  VALUES (user_id, 'admin')
  ON CONFLICT (id) DO UPDATE SET role = 'admin', updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to demote an admin to regular user
CREATE OR REPLACE FUNCTION public.demote_to_user(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.user_roles
  SET role = 'user', updated_at = now()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 