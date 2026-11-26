-- Make admin_id nullable in admin_audit_logs to support system actions
-- This allows automated processes (like cron jobs) to create audit logs without an admin user

ALTER TABLE public.admin_audit_logs 
ALTER COLUMN admin_id DROP NOT NULL;

-- Update the foreign key constraint to allow NULL
-- The existing constraint already allows NULL since we're just making the column nullable

-- Add a comment to document this change
COMMENT ON COLUMN public.admin_audit_logs.admin_id IS 
'Admin user ID who performed the action. NULL for system-initiated actions (e.g., automated access expiration).';
