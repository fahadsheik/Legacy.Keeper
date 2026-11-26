-- Create Operations & Affiliate Team Tables
-- This migration adds support for affiliate program and operations team management

-- 1. Affiliate Program Tables
CREATE TABLE IF NOT EXISTS public.affiliates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL UNIQUE,
    commission_rate DECIMAL(5,2) DEFAULT 10.00, -- Commission percentage
    total_referrals INTEGER DEFAULT 0,
    total_commission_earned DECIMAL(15,2) DEFAULT 0.00,
    pending_commission DECIMAL(15,2) DEFAULT 0.00,
    paid_commission DECIMAL(15,2) DEFAULT 0.00,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending')),
    payment_method TEXT, -- Bank details, PayPal, etc.
    payment_details JSONB DEFAULT '{}', -- Store payment information
    notes TEXT,
    approved_by UUID REFERENCES public.users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Affiliate Referrals Table
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    referred_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL,
    conversion_date TIMESTAMPTZ,
    commission_amount DECIMAL(15,2) DEFAULT 0.00,
    commission_status TEXT DEFAULT 'pending' CHECK (commission_status IN ('pending', 'approved', 'paid', 'cancelled')),
    order_value DECIMAL(15,2), -- Value of the transaction that generated commission
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Affiliate Payouts Table
CREATE TABLE IF NOT EXISTS public.affiliate_payouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL,
    payout_method TEXT NOT NULL,
    payout_details JSONB DEFAULT '{}',
    transaction_id TEXT, -- External payment processor transaction ID
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    processed_by UUID REFERENCES public.users(id),
    processed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Operations Team Tables
CREATE TABLE IF NOT EXISTS public.admin_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB DEFAULT '{}', -- Store role permissions
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Admin User Roles Table
CREATE TABLE IF NOT EXISTS public.admin_user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    admin_role_id UUID NOT NULL REFERENCES public.admin_roles(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES public.users(id),
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, admin_role_id)
);

-- 6. Operations Tasks Table
CREATE TABLE IF NOT EXISTS public.operations_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    task_type TEXT NOT NULL CHECK (task_type IN ('user_support', 'affiliate_review', 'content_moderation', 'system_maintenance', 'compliance_check', 'other')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled', 'on_hold')),
    assigned_to UUID REFERENCES public.users(id),
    assigned_by UUID REFERENCES public.users(id),
    related_user_id UUID REFERENCES public.users(id), -- User this task relates to
    related_entity_type TEXT, -- 'affiliate', 'user', 'transaction', etc.
    related_entity_id UUID, -- ID of the related entity
    due_date TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    notes TEXT,
    attachments JSONB DEFAULT '[]', -- Array of attachment URLs
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Operations Activity Log Table
CREATE TABLE IF NOT EXISTS public.operations_activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operator_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL, -- 'user', 'affiliate', 'task', etc.
    entity_id UUID NOT NULL,
    old_values JSONB DEFAULT '{}',
    new_values JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default admin roles
INSERT INTO public.admin_roles (name, description, permissions) VALUES
('Super Admin', 'Full system access', '{"all": true}'),
('Operations Manager', 'Manage operations team and tasks', '{"operations": ["read", "write", "delete"], "users": ["read", "write"], "affiliates": ["read", "write"]}'),
('Affiliate Manager', 'Manage affiliate program', '{"affiliates": ["read", "write", "approve_payouts"], "users": ["read"]}'),
('Support Agent', 'Handle user support tasks', '{"users": ["read", "write"], "tasks": ["read", "write"]}'),
('Content Moderator', 'Review and moderate content', '{"content": ["read", "write", "moderate"], "users": ["read"]}')
ON CONFLICT (name) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_affiliates_user_id ON public.affiliates(user_id);
CREATE INDEX IF NOT EXISTS idx_affiliates_referral_code ON public.affiliates(referral_code);
CREATE INDEX IF NOT EXISTS idx_affiliates_status ON public.affiliates(status);

CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_affiliate_id ON public.affiliate_referrals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_referred_user_id ON public.affiliate_referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_status ON public.affiliate_referrals(commission_status);

CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_affiliate_id ON public.affiliate_payouts(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_status ON public.affiliate_payouts(status);

CREATE INDEX IF NOT EXISTS idx_admin_user_roles_user_id ON public.admin_user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_user_roles_admin_role_id ON public.admin_user_roles(admin_role_id);

CREATE INDEX IF NOT EXISTS idx_operations_tasks_assigned_to ON public.operations_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_operations_tasks_status ON public.operations_tasks(status);
CREATE INDEX IF NOT EXISTS idx_operations_tasks_priority ON public.operations_tasks(priority);

CREATE INDEX IF NOT EXISTS idx_operations_activity_log_operator_id ON public.operations_activity_log(operator_id);
CREATE INDEX IF NOT EXISTS idx_operations_activity_log_entity_type ON public.operations_activity_log(entity_type);
CREATE INDEX IF NOT EXISTS idx_operations_activity_log_created_at ON public.operations_activity_log(created_at);

-- Enable RLS on all tables
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operations_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operations_activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Affiliates
CREATE POLICY "Users can view own affiliate data" ON public.affiliates
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage affiliates" ON public.affiliates
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (ar.permissions->>'all' = 'true' OR ar.permissions->'affiliates' ? 'read')
    )
);

-- RLS Policies for Operations
CREATE POLICY "Admins can manage operations" ON public.operations_tasks
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (ar.permissions->>'all' = 'true' OR ar.permissions->'operations' ? 'read')
    )
);

CREATE POLICY "Users can view assigned tasks" ON public.operations_tasks
FOR SELECT USING (assigned_to = auth.uid());

-- Service role has full access
CREATE POLICY "Service role full access affiliates" ON public.affiliates
FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access operations" ON public.operations_tasks
FOR ALL USING (auth.role() = 'service_role');

-- Functions for affiliate management
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
    exists_check INTEGER;
BEGIN
    LOOP
        -- Generate a random 8-character code
        code := upper(substring(md5(random()::text) from 1 for 8));
        
        -- Check if code already exists
        SELECT COUNT(*) INTO exists_check FROM public.affiliates WHERE referral_code = code;
        
        -- If code doesn't exist, return it
        IF exists_check = 0 THEN
            RETURN code;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to update affiliate statistics
CREATE OR REPLACE FUNCTION update_affiliate_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update total referrals and commission for the affiliate
    UPDATE public.affiliates 
    SET 
        total_referrals = (
            SELECT COUNT(*) 
            FROM public.affiliate_referrals 
            WHERE affiliate_id = NEW.affiliate_id
        ),
        total_commission_earned = (
            SELECT COALESCE(SUM(commission_amount), 0) 
            FROM public.affiliate_referrals 
            WHERE affiliate_id = NEW.affiliate_id 
            AND commission_status IN ('approved', 'paid')
        ),
        pending_commission = (
            SELECT COALESCE(SUM(commission_amount), 0) 
            FROM public.affiliate_referrals 
            WHERE affiliate_id = NEW.affiliate_id 
            AND commission_status = 'pending'
        ),
        updated_at = NOW()
    WHERE id = NEW.affiliate_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update affiliate stats when referrals change
CREATE TRIGGER trigger_update_affiliate_stats
    AFTER INSERT OR UPDATE ON public.affiliate_referrals
    FOR EACH ROW
    EXECUTE FUNCTION update_affiliate_stats();

-- Comments for documentation
COMMENT ON TABLE public.affiliates IS 'Stores affiliate program participants and their performance metrics';
COMMENT ON TABLE public.affiliate_referrals IS 'Tracks individual referrals made by affiliates';
COMMENT ON TABLE public.affiliate_payouts IS 'Records commission payouts to affiliates';
COMMENT ON TABLE public.admin_roles IS 'Defines administrative roles and their permissions';
COMMENT ON TABLE public.admin_user_roles IS 'Assigns administrative roles to users';
COMMENT ON TABLE public.operations_tasks IS 'Manages operational tasks and assignments';
COMMENT ON TABLE public.operations_activity_log IS 'Logs all administrative actions for audit purposes';