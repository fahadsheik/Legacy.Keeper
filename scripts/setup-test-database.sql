-- Test Database Setup for Tutorial System
-- Run this in Supabase SQL Editor

-- Ensure users table exists
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    dob DATE,
    gender TEXT,
    government_id_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure roles table exists
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default roles if they don't exist
INSERT INTO public.roles (name, description) VALUES 
('user', 'Regular user role'),
('nominee', 'Nominee role with limited access'),
('trustee', 'Trustee role with approval permissions'),
('admin', 'Administrator role with full access')
ON CONFLICT (name) DO NOTHING;

-- Ensure user_roles table exists
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    related_user_id UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role_id, related_user_id)
);

-- Tutorial settings table (from migration)
CREATE TABLE IF NOT EXISTS public.user_tutorial_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    completed_tutorials JSONB DEFAULT '{}',
    tutorial_preferences JSONB DEFAULT '{
        "auto_start": true,
        "show_hints": true,
        "skip_completed": true
    }',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tutorial_settings_user_id ON public.user_tutorial_settings(user_id);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tutorial_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile" ON public.users
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for user_roles table
CREATE POLICY "Users can view own roles" ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for tutorial settings
CREATE POLICY "Users can view own tutorial settings" ON public.user_tutorial_settings
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own tutorial settings" ON public.user_tutorial_settings
FOR ALL USING (auth.uid() = user_id);

-- Function to initialize tutorial settings for new users
CREATE OR REPLACE FUNCTION initialize_user_tutorial_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_tutorial_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically create tutorial settings for new users
DROP TRIGGER IF EXISTS trigger_initialize_tutorial_settings ON public.users;
CREATE TRIGGER trigger_initialize_tutorial_settings
    AFTER INSERT ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION initialize_user_tutorial_settings();

-- Create test users (optional - for immediate testing)
-- Note: These will only work if the auth.users already exist in Supabase Auth

-- Test user 1
INSERT INTO public.users (id, name, email, phone, dob, gender, created_at, updated_at) VALUES 
('00000000-0000-0000-0000-000000000001', 'Tutorial Test User', 'test@legacykeeper.com', '+911234567890', '1990-01-01', 'male', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Test user 2
INSERT INTO public.users (id, name, email, phone, dob, gender, created_at, updated_at) VALUES 
('00000000-0000-0000-0000-000000000002', 'Demo Tutorial User', 'demo@legacykeeper.com', '+911234567891', '1985-05-15', 'female', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Test user 3
INSERT INTO public.users (id, name, email, phone, dob, gender, created_at, updated_at) VALUES 
('00000000-0000-0000-0000-000000000003', 'Admin Test User', 'admin@legacykeeper.com', '+911234567892', '1980-12-25', 'other', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Assign default user roles
INSERT INTO public.user_roles (user_id, role_id) 
SELECT u.id, r.id 
FROM public.users u, public.roles r 
WHERE u.email IN ('test@legacykeeper.com', 'demo@legacykeeper.com', 'admin@legacykeeper.com') 
AND r.name = 'user'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Comments for documentation
COMMENT ON TABLE public.users IS 'User profile information';
COMMENT ON TABLE public.user_tutorial_settings IS 'Stores user tutorial completion status and preferences';
COMMENT ON COLUMN public.user_tutorial_settings.completed_tutorials IS 'JSON object tracking completed tutorials by route';
COMMENT ON COLUMN public.user_tutorial_settings.tutorial_preferences IS 'User preferences for tutorial behavior';

-- Verify setup
SELECT 'Setup completed successfully!' as status;
SELECT 'Users table: ' || COUNT(*) || ' records' as users_count FROM public.users;
SELECT 'Roles table: ' || COUNT(*) || ' records' as roles_count FROM public.roles;
SELECT 'Tutorial settings table: ' || COUNT(*) || ' records' as tutorial_settings_count FROM public.user_tutorial_settings;