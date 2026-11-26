-- Create Emergency Requests System Tables
-- This migration adds support for emergency access requests when account owners are deceased or incapacitated

-- 1. Emergency Requests Table
CREATE TABLE IF NOT EXISTS public.emergency_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Requester Information
    requester_name TEXT NOT NULL,
    requester_email TEXT NOT NULL,
    requester_phone TEXT,
    requester_relationship TEXT,
    
    -- Account Owner Information
    account_owner_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    account_owner_name TEXT NOT NULL,
    account_owner_email TEXT,
    
    -- Request Details
    request_type TEXT NOT NULL CHECK (request_type IN ('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other')),
    reason TEXT,
    priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Urgent', 'High', 'Normal')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Review', 'Verified', 'Approved', 'Rejected', 'Pending Second Approval', 'Access Expired')),
    
    -- Verification
    verification_status TEXT NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Pending', 'In Review', 'Verified', 'Rejected')),
    verification_checks JSONB DEFAULT '{}',
    verification_notes TEXT,
    verified_by UUID REFERENCES public.users(id),
    verified_at TIMESTAMPTZ,
    
    -- Decision
    decision TEXT CHECK (decision IN ('approve', 'reject')),
    access_duration_hours INTEGER,
    access_level TEXT CHECK (access_level IN ('full', 'limited', 'view')),
    decision_reason TEXT,
    requires_second_approval BOOLEAN DEFAULT false,
    decided_by UUID REFERENCES public.users(id),
    decided_at TIMESTAMPTZ,
    
    -- SLA Tracking
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sla_deadline TIMESTAMPTZ NOT NULL,
    time_remaining_minutes INTEGER GENERATED ALWAYS AS (
        EXTRACT(EPOCH FROM (sla_deadline - NOW())) / 60
    ) STORED,
    
    -- Documents
    documents_provided INTEGER DEFAULT 0,
    documents_metadata JSONB DEFAULT '[]',
    
    -- Notes
    notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Emergency Communications Table
CREATE TABLE IF NOT EXISTS public.emergency_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.emergency_requests(id) ON DELETE CASCADE,
    sent_by UUID NOT NULL REFERENCES public.users(id),
    method TEXT NOT NULL CHECK (method IN ('email', 'sms', 'phone')),
    subject TEXT,
    message TEXT NOT NULL,
    recipient TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Emergency Access Grants Table
CREATE TABLE IF NOT EXISTS public.emergency_access_grants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.emergency_requests(id) ON DELETE CASCADE,
    granted_by UUID NOT NULL REFERENCES public.users(id),
    access_level TEXT NOT NULL CHECK (access_level IN ('full', 'limited', 'view')),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES public.users(id),
    revoked_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Admin Audit Logs Table (if not exists)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES public.users(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID NOT NULL,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add retention policy comment
COMMENT ON TABLE public.admin_audit_logs IS 
'Audit log for all administrative actions on emergency requests. 
RETENTION POLICY: Records must be retained for a minimum of 7 years for compliance purposes.
Automated deletion of records older than 7 years should be implemented via scheduled job.';

-- Create indexes for query performance
CREATE INDEX IF NOT EXISTS idx_emergency_requests_verification_status ON public.emergency_requests(verification_status);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_priority ON public.emergency_requests(priority);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_status ON public.emergency_requests(status);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_submitted_at ON public.emergency_requests(submitted_at);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_account_owner_id ON public.emergency_requests(account_owner_id);

CREATE INDEX IF NOT EXISTS idx_emergency_communications_request_id ON public.emergency_communications(request_id);

CREATE INDEX IF NOT EXISTS idx_emergency_access_grants_request_id ON public.emergency_access_grants(request_id);
CREATE INDEX IF NOT EXISTS idx_emergency_access_grants_expires_at ON public.emergency_access_grants(expires_at);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_id ON public.admin_audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_resource_type ON public.admin_audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON public.admin_audit_logs(created_at);

-- Enable Row Level Security on all tables
ALTER TABLE public.emergency_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_access_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for emergency_requests
CREATE POLICY "Admins can manage emergency requests" ON public.emergency_requests
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'read'
        )
    )
);

CREATE POLICY "Service role full access emergency requests" ON public.emergency_requests
FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for emergency_communications
CREATE POLICY "Admins can manage communications" ON public.emergency_communications
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'read'
        )
    )
);

CREATE POLICY "Service role full access communications" ON public.emergency_communications
FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for emergency_access_grants
CREATE POLICY "Admins can manage access grants" ON public.emergency_access_grants
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'emergency' ? 'write'
        )
    )
);

CREATE POLICY "Service role full access grants" ON public.emergency_access_grants
FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for admin_audit_logs
CREATE POLICY "Admins can read audit logs" ON public.admin_audit_logs
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (
            ar.permissions->>'all' = 'true' OR 
            ar.permissions->'audit' ? 'read'
        )
    )
);

CREATE POLICY "Service role can insert audit logs" ON public.admin_audit_logs
FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Triggers to automatically update updated_at
CREATE TRIGGER trigger_emergency_requests_updated_at
    BEFORE UPDATE ON public.emergency_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_emergency_access_grants_updated_at
    BEFORE UPDATE ON public.emergency_access_grants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE public.emergency_requests IS 'Stores emergency access requests for deceased or incapacitated account owners';
COMMENT ON TABLE public.emergency_communications IS 'Logs all communications between admins and emergency request submitters';
COMMENT ON TABLE public.emergency_access_grants IS 'Tracks approved emergency access grants with expiration times';
COMMENT ON TABLE public.admin_audit_logs IS 'Comprehensive audit trail for all administrative actions';

COMMENT ON COLUMN public.emergency_requests.time_remaining_minutes IS 'Calculated field showing minutes remaining until SLA deadline';
COMMENT ON COLUMN public.emergency_requests.documents_metadata IS 'JSONB array storing metadata for uploaded documents';
COMMENT ON COLUMN public.emergency_requests.verification_checks IS 'JSONB object storing verification check results (identity, relationship, documentation, authorization)';
