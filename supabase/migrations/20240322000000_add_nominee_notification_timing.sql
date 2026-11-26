-- Add nominee notification timing fields to crucial collections
-- These fields control when nominees should be informed about entries

-- Transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Deposits and Investments table
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE deposits_investments ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Insurance table
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE insurance ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Digital Accounts table
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE digital_accounts ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Wills table
ALTER TABLE wills ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE wills ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE wills ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE wills ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE wills ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE wills ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Business Plans table
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'));
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS access_date TEXT;
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE business_plans ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Update debts_loans to add approval fields if not present
ALTER TABLE debts_loans ADD COLUMN IF NOT EXISTS trustee_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE debts_loans ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE debts_loans ADD COLUMN IF NOT EXISTS access_granted_by TEXT;
ALTER TABLE debts_loans ADD COLUMN IF NOT EXISTS access_granted_at TEXT;

-- Create access requests table for tracking trustee/admin approval workflow
CREATE TABLE IF NOT EXISTS nominee_access_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  collection_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('after_death', 'scheduled', 'hospitalization')),
  requested_by TEXT NOT NULL,
  requested_by_role TEXT NOT NULL CHECK (requested_by_role IN ('trustee', 'admin')),
  trustee_approved BOOLEAN DEFAULT FALSE,
  trustee_approved_by TEXT,
  trustee_approved_at TEXT,
  admin_approved BOOLEAN DEFAULT FALSE,
  admin_approved_by TEXT,
  admin_approved_at TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'trustee_approved', 'admin_approved', 'rejected', 'completed')),
  reason TEXT,
  created TEXT DEFAULT (datetime('now')),
  updated TEXT DEFAULT (datetime('now'))
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_access_requests_user ON nominee_access_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_access_requests_record ON nominee_access_requests(collection_name, record_id);
CREATE INDEX IF NOT EXISTS idx_access_requests_status ON nominee_access_requests(status);
