# Quick Reference Card

## 🔐 Login URLs

| User Type | Login URL | Dashboard URL |
|-----------|-----------|---------------|
| **Regular User** | `/` | `/dashboard` |
| **Administrator** | `/admin/login` | `/admin/dashboard` |

## 👤 User Access

### Login
```
URL: http://localhost:3000/
Features: Registration, Login, Password Reset
Redirects to: /dashboard
```

### Dashboard Features
- Transactions
- Documents
- Reminders
- Nominees & Trustees
- Requests
- Debts & Loans
- Deposits & Investments
- Insurance
- Health Records
- Family Vaults
- Digital Accounts
- Will & Succession
- Business Plans
- Profile & Settings

## 👨‍💼 Admin Access

### Login
```
URL: http://localhost:3000/admin/login
Requirements: Active admin_user_roles entry
Redirects to: /admin/dashboard
```

### Dashboard Features
- System Statistics
- Affiliate Management
- Operations Management
- Team Management
- Activity Logs

## 🔧 Create Admin User

1. Register regular user at `/`
2. Run SQL script:
```sql
-- Get user ID
SELECT id, email FROM users WHERE email = 'your@email.com';

-- Assign admin role
INSERT INTO admin_user_roles (id, user_id, admin_role_id, assigned_by, status)
SELECT 
  gen_random_uuid(),
  u.id,
  ar.id,
  u.id,
  'active'
FROM users u
CROSS JOIN admin_roles ar
WHERE u.email = 'your@email.com' 
  AND ar.name = 'Super Admin';
```
3. Login at `/admin/login`

## 🛡️ Security

### Route Protection
- `/dashboard/*` - Requires authentication
- `/admin/*` - Requires authentication + admin role
- `/admin/login` - Public (validates admin after login)
- `/` - Public (user login/registration)

### Access Control
- Users cannot access `/admin/*` routes
- Admins can access both user and admin routes
- Middleware validates all protected routes
- Database RLS policies enforce data access

## 📊 Database Tables

### User Tables
`users`, `transactions`, `documents`, `reminders`, `nominees`, `trustees`, `requests`, `debts_loans`, `deposits_investments`, `insurance`, `health_records`, `family_vaults`, `digital_accounts`, `wills`, `business_plans`

### Admin Tables
`admin_roles`, `admin_user_roles`, `affiliates`, `affiliate_referrals`, `affiliate_payouts`, `operations_tasks`, `operations_activity_log`

## 🧪 Test Credentials

### Regular User
```
Email: test@legacykeeper.com
Password: TestUser123!
Login at: /
```

### Admin User (after setup)
```
Email: admin@legacykeeper.com
Password: AdminUser123!
Login at: /admin/login
```

## 📁 Key Files

| File | Purpose |
|------|---------|
| `app/page.tsx` | User login/registration |
| `app/admin/login/page.tsx` | Admin login |
| `app/dashboard/page.tsx` | User dashboard |
| `app/admin/dashboard/page.tsx` | Admin dashboard |
| `middleware.ts` | Route protection |
| `CREATE_ADMIN_USER.sql` | Admin user creation |

## 🚀 Quick Start

### Start Development Server
```bash
npm run dev
```

### Access Application
- User Login: http://localhost:3000/
- Admin Login: http://localhost:3000/admin/login

### Create First Admin
1. Register at http://localhost:3000/
2. Run `CREATE_ADMIN_USER.sql` script
3. Login at http://localhost:3000/admin/login

## 📚 Documentation

- `IMPLEMENTATION_COMPLETE.md` - Full implementation details
- `ADMIN_USER_SEPARATION_GUIDE.md` - Complete separation guide
- `USER_PAGE_IMPLEMENTATION_SUMMARY.md` - User features
- `TEST_CREDENTIALS.md` - Test accounts

## ✅ Status

All features implemented and working:
- ✅ Separate login pages
- ✅ Separate dashboards
- ✅ Database connectivity
- ✅ Access control
- ✅ Security measures
