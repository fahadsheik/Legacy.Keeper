# System Architecture - User & Admin Separation

## Login Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Application Entry                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   User Type?    │
                    └─────────────────┘
                         │        │
            ┌────────────┘        └────────────┐
            ▼                                   ▼
    ┌──────────────┐                   ┌──────────────┐
    │  Regular     │                   │    Admin     │
    │    User      │                   │     User     │
    └──────────────┘                   └──────────────┘
            │                                   │
            ▼                                   ▼
    ┌──────────────┐                   ┌──────────────┐
    │      /       │                   │ /admin/login │
    │  (Homepage)  │                   │              │
    └──────────────┘                   └──────────────┘
            │                                   │
            ▼                                   ▼
    ┌──────────────┐                   ┌──────────────┐
    │   Register   │                   │   Validate   │
    │      or      │                   │  Admin Role  │
    │    Login     │                   │              │
    └──────────────┘                   └──────────────┘
            │                                   │
            ▼                                   ▼
    ┌──────────────┐                   ┌──────────────┐
    │  /dashboard  │                   │/admin/       │
    │              │                   │ dashboard    │
    └──────────────┘                   └──────────────┘
```

## Dashboard Structure

```
┌─────────────────────────────────────────────────────────────┐
│                      USER DASHBOARD                          │
│                      (/dashboard)                            │
├─────────────────────────────────────────────────────────────┤
│  Sidebar Navigation:                                         │
│  ├─ Dashboard                                                │
│  ├─ Finance                                                  │
│  │  ├─ Transactions                                          │
│  │  ├─ Debts and Loans                                       │
│  │  ├─ Deposits and Investments                              │
│  │  └─ Documents Store                                       │
│  ├─ Family                                                   │
│  │  ├─ Insurance                                             │
│  │  ├─ Health Records                                        │
│  │  ├─ Family Vaults                                         │
│  │  └─ Digital Accounts                                      │
│  ├─ Financial Planning                                       │
│  │  ├─ Will and Successions                                  │
│  │  └─ Business Plans                                        │
│  ├─ Reminders                                                │
│  ├─ Requests                                                 │
│  ├─ Nominees                                                 │
│  ├─ Trustees                                                 │
│  ├─ User Roles                                               │
│  ├─ Profile                                                  │
│  ├─ Settings                                                 │
│  ├─ Notifications                                            │
│  ├─ Audit Log                                                │
│  ├─ Invitation Status                                        │
│  ├─ Help & Support                                           │
│  └─ Logout                                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     ADMIN DASHBOARD                          │
│                   (/admin/dashboard)                         │
├─────────────────────────────────────────────────────────────┤
│  Header:                                                     │
│  ├─ Admin Dashboard Title                                    │
│  ├─ Role Display                                             │
│  └─ Logout                                                   │
│                                                              │
│  Summary Cards:                                              │
│  ├─ Total Users                                              │
│  ├─ Affiliates                                               │
│  ├─ Operations Tasks                                         │
│  └─ Active Admins                                            │
│                                                              │
│  Quick Access:                                               │
│  ├─ Affiliate Management (/admin/dashboard/affiliates)      │
│  │  ├─ View Affiliates                                       │
│  │  ├─ Track Referrals                                       │
│  │  ├─ Approve Payouts                                       │
│  │  └─ Update Status                                         │
│  │                                                           │
│  └─ Operations Management (/admin/dashboard/operations)     │
│     ├─ Manage Team                                           │
│     ├─ Create Tasks                                          │
│     ├─ Assign Tasks                                          │
│     └─ View Activity Logs                                    │
└─────────────────────────────────────────────────────────────┘
```

## Database Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      DATABASE TABLES                         │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
        ┌──────────────┐          ┌──────────────┐
        │  USER TABLES │          │ ADMIN TABLES │
        └──────────────┘          └──────────────┘
                │                           │
    ┌───────────┼───────────┐      ┌───────┼───────┐
    ▼           ▼           ▼      ▼       ▼       ▼
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ users  │ │transac-│ │documen-│ │admin_  │ │affili- │
│        │ │tions   │ │ts      │ │roles   │ │ates    │
└────────┘ └────────┘ └────────┘ └────────┘ └────────┘
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│remind- │ │nominees│ │trustees│ │admin_  │ │opera-  │
│ers     │ │        │ │        │ │user_   │ │tions_  │
│        │ │        │ │        │ │roles   │ │tasks   │
└────────┘ └────────┘ └────────┘ └────────┘ └────────┘
┌────────┐ ┌────────┐ ┌────────┐
│requests│ │debts_  │ │deposits│
│        │ │loans   │ │invest- │
│        │ │        │ │ments   │
└────────┘ └────────┘ └────────┘
┌────────┐ ┌────────┐ ┌────────┐
│insuran-│ │health_ │ │family_ │
│ce      │ │records │ │vaults  │
└────────┘ └────────┘ └────────┘
┌────────┐ ┌────────┐ ┌────────┐
│digital_│ │wills   │ │business│
│accounts│ │        │ │_plans  │
└────────┘ └────────┘ └────────┘
```

## Security & Access Control

```
┌─────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE PROTECTION                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Request Path   │
                    └─────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │   Public     │  │     User     │  │    Admin     │
    │   Routes     │  │    Routes    │  │   Routes     │
    └──────────────┘  └──────────────┘  └──────────────┘
            │                 │                 │
            ▼                 ▼                 ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │   Allow      │  │   Check      │  │   Check      │
    │   Access     │  │   Auth       │  │   Auth +     │
    │              │  │              │  │   Admin Role │
    └──────────────┘  └──────────────┘  └──────────────┘
                              │                 │
                    ┌─────────┴─────────┐       │
                    ▼                   ▼       ▼
            ┌──────────────┐    ┌──────────────┐
            │   Redirect   │    │   Grant      │
            │   to Login   │    │   Access     │
            └──────────────┘    └──────────────┘
```

## Permission System

```
┌─────────────────────────────────────────────────────────────┐
│                      ADMIN ROLES                             │
└─────────────────────────────────────────────────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │ Super Admin  │  │  Affiliate   │  │ Operations   │
    │              │  │   Manager    │  │   Manager    │
    └──────────────┘  └──────────────┘  └──────────────┘
            │                 │                 │
            ▼                 ▼                 ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │ permissions: │  │ permissions: │  │ permissions: │
    │ { all: true }│  │ { affiliates │  │ { operations │
    │              │  │   : [...] }  │  │   : [...] }  │
    └──────────────┘  └──────────────┘  └──────────────┘
            │                 │                 │
            └─────────────────┼─────────────────┘
                              ▼
                    ┌─────────────────┐
                    │ admin_user_roles│
                    │   (Junction)    │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   User Access   │
                    │   Determined    │
                    └─────────────────┘
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER DATA FLOW                            │
└─────────────────────────────────────────────────────────────┘

User Action → Component → Server Action → Supabase → Database
                  ↓                                      ↓
            UI Update ← Response ← Result ← Query Result


┌─────────────────────────────────────────────────────────────┐
│                   ADMIN DATA FLOW                            │
└─────────────────────────────────────────────────────────────┘

Admin Action → Component → API Route → Validate Role → Supabase
                  ↓                                        ↓
            UI Update ← Response ← Result ← Query Result ← Database
                                              ↓
                                    Activity Log Created
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  USER AUTHENTICATION                         │
└─────────────────────────────────────────────────────────────┘

1. User enters credentials at /
2. Supabase Auth validates
3. Session created
4. Redirect to /dashboard
5. Access user features


┌─────────────────────────────────────────────────────────────┐
│                 ADMIN AUTHENTICATION                         │
└─────────────────────────────────────────────────────────────┘

1. Admin enters credentials at /admin/login
2. Supabase Auth validates
3. Check admin_user_roles table
4. If admin role exists:
   - Session created
   - Redirect to /admin/dashboard
   - Access admin features
5. If no admin role:
   - Deny access
   - Show error message
   - Logout user
```

## Summary

This architecture provides:
- ✅ Complete separation of user and admin interfaces
- ✅ Secure authentication and authorization
- ✅ Role-based access control
- ✅ Database-level security
- ✅ Middleware protection
- ✅ Activity logging
- ✅ Scalable permission system
