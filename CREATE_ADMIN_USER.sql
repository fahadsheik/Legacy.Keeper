-- Script to Create Admin Users
-- Run this after creating a regular user account via the registration page

-- Step 1: Create admin roles (if they don't exist)
INSERT INTO admin_roles (id, name, description, permissions, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Super Admin', 'Full system access with all permissions', '{"all": true}'::jsonb, NOW(), NOW()),
  (gen_random_uuid(), 'Affiliate Manager', 'Manage affiliate program and payouts', '{"affiliates": ["read", "write", "approve_payouts"]}'::jsonb, NOW(), NOW()),
  (gen_random_uuid(), 'Operations Manager', 'Manage operations team and tasks', '{"operations": ["read", "write", "assign_tasks"]}'::jsonb, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Step 2: Get the user ID and admin role ID
-- Replace 'admin@example.com' with the actual admin user's email
-- Replace 'Super Admin' with the desired role name

-- Example: Assign Super Admin role to a user
INSERT INTO admin_user_roles (
  id,
  user_id,
  admin_role_id,
  assigned_by,
  assigned_at,
  status,
  created_at,
  updated_at
)
SELECT 
  gen_random_uuid(),
  u.id,
  ar.id,
  u.id, -- Self-assigned for first admin
  NOW(),
  'active',
  NOW(),
  NOW()
FROM users u
CROSS JOIN admin_roles ar
WHERE u.email = 'admin@example.com' -- CHANGE THIS EMAIL
  AND ar.name = 'Super Admin' -- CHANGE THIS ROLE IF NEEDED
ON CONFLICT DO NOTHING;

-- Verify the admin user was created
SELECT 
  u.email,
  u.name,
  ar.name as role_name,
  ar.permissions,
  aur.status,
  aur.assigned_at
FROM admin_user_roles aur
JOIN users u ON u.id = aur.user_id
JOIN admin_roles ar ON ar.id = aur.admin_role_id
WHERE u.email = 'admin@example.com'; -- CHANGE THIS EMAIL

-- Quick reference: Assign different roles to users
-- 
-- For Affiliate Manager:
-- INSERT INTO admin_user_roles (id, user_id, admin_role_id, assigned_by, assigned_at, status, created_at, updated_at)
-- SELECT gen_random_uuid(), u.id, ar.id, '[ASSIGNER_USER_ID]', NOW(), 'active', NOW(), NOW()
-- FROM users u
-- CROSS JOIN admin_roles ar
-- WHERE u.email = 'affiliate@example.com' AND ar.name = 'Affiliate Manager';
--
-- For Operations Manager:
-- INSERT INTO admin_user_roles (id, user_id, admin_role_id, assigned_by, assigned_at, status, created_at, updated_at)
-- SELECT gen_random_uuid(), u.id, ar.id, '[ASSIGNER_USER_ID]', NOW(), 'active', NOW(), NOW()
-- FROM users u
-- CROSS JOIN admin_roles ar
-- WHERE u.email = 'operations@example.com' AND ar.name = 'Operations Manager';

-- To remove admin access from a user:
-- UPDATE admin_user_roles 
-- SET status = 'inactive', updated_at = NOW()
-- WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');

-- To view all admin users:
-- SELECT 
--   u.email,
--   u.name,
--   ar.name as role_name,
--   aur.status,
--   aur.assigned_at
-- FROM admin_user_roles aur
-- JOIN users u ON u.id = aur.user_id
-- JOIN admin_roles ar ON ar.id = aur.admin_role_id
-- ORDER BY aur.assigned_at DESC;
