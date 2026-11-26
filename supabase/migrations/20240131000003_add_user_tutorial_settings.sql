-- Migration: Add user tutorial settings table
-- Created: 2024-01-31
-- Purpose: Track which tutorials users have completed

-- Create user_tutorial_settings table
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

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_tutorial_settings_user_id 
ON public.user_tutorial_settings(user_id);

-- Enable RLS
ALTER TABLE public.user_tutorial_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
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

-- Insert default tutorial settings for existing users
INSERT INTO public.user_tutorial_settings (user_id)
SELECT id FROM public.users
ON CONFLICT (user_id) DO NOTHING;

-- Add comments for documentation
COMMENT ON TABLE public.user_tutorial_settings IS 'Stores user tutorial completion status and preferences';
COMMENT ON COLUMN public.user_tutorial_settings.completed_tutorials IS 'JSON object tracking completed tutorials by route';
COMMENT ON COLUMN public.user_tutorial_settings.tutorial_preferences IS 'User preferences for tutorial behavior';