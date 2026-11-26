# Nominee Access Timing Feature

## Overview
This feature allows users to control when their nominees should be informed about crucial entries in the system. 

### Access Options:
1. **Immediate** (default) - Nominees are informed right away
2. **After Death** - Requires trustee approval → admin approval → then nominees are informed
3. **Scheduled** - Requires trustee approval → admin approval → nominees informed on the set date

## Approval Workflow

### For Immediate Access
- No approval needed
- Nominees can see the information immediately

### For Restricted Access (After Death / Scheduled)
1. **Trustee Initiates Request**
   - Trustee creates an access request with a reason
   - If no trustee is assigned, admin acts as trustee
   - Request is automatically marked as "trustee_approved"

2. **Admin Reviews Request**
   - Super admin receives notification
   - Admin reviews the trustee-approved request
   - Admin can approve or reject with reason

3. **Nominees Are Notified**
   - Upon admin approval, the record is marked as accessible
   - All nominees receive email notification
   - Nominees can now view the information

### Special Cases
- **No Trustee Assigned**: Admin automatically acts as trustee
- **Hospitalization**: Trustee can create emergency access request
- **Death**: Trustee initiates "after_death" access requests for all restricted entries

## Affected Collections
The following collections now support nominee access timing:

- ✅ Transactions
- ✅ Debts & Loans
- ✅ Deposits & Investments
- ✅ Insurance
- ✅ Digital Accounts
- ✅ Wills
- ✅ Business Plans

## Database Schema

### Entry Tables
Each collection has these fields:

```sql
nominee_access TEXT DEFAULT 'immediate' CHECK (nominee_access IN ('immediate', 'after_death', 'scheduled'))
access_date TEXT -- ISO date string, required when nominee_access = 'scheduled'
trustee_approved BOOLEAN DEFAULT FALSE
admin_approved BOOLEAN DEFAULT FALSE
access_granted_by TEXT -- User ID who granted access
access_granted_at TEXT -- ISO timestamp
```

### Access Requests Table
Tracks the approval workflow:

```sql
CREATE TABLE nominee_access_requests (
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
```

## Implementation Details

### Backend (Server Actions)

**File**: `app/actions/nominee-access-requests.ts`

Key functions:
- `createAccessRequest()` - Trustee creates access request
- `trusteeApproveAccessRequest()` - Trustee approves (if not auto-approved)
- `adminApproveAccessRequest()` - Admin final approval, grants access
- `rejectAccessRequest()` - Reject with reason
- `getTrusteeAccessRequests()` - Get pending requests for trustee
- `getAdminAccessRequests()` - Get trustee-approved requests for admin

### Frontend Components

**1. Nominee Access Selector**
`components/shared/nominee-access-selector.tsx`
- Radio button group for access options
- Date picker for scheduled access
- Info alert explaining approval workflow

**2. Trustee Access Requests**
`components/access-requests/trustee-access-requests.tsx`
- Shows pending access requests for trustee
- Approve/reject functionality
- Forwards to admin upon approval

**3. Admin Access Requests**
`components/access-requests/admin-access-requests.tsx`
- Shows trustee-approved requests
- Final approval grants nominee access
- Triggers nominee notifications

## Integration Steps

### 1. Add to Entry Forms

```tsx
import { NomineeAccessSelector } from "@/components/shared/nominee-access-selector"

function MyForm() {
  const [nomineeAccess, setNomineeAccess] = useState("immediate")
  const [accessDate, setAccessDate] = useState<string>()

  return (
    <form>
      {/* Other form fields */}
      
      <NomineeAccessSelector
        value={nomineeAccess}
        accessDate={accessDate}
        onChange={(access, date) => {
          setNomineeAccess(access)
          setAccessDate(date)
        }}
      />
      
      {/* Submit button */}
    </form>
  )
}
```

### 2. Add Trustee Dashboard

```tsx
import { TrusteeAccessRequests } from "@/components/access-requests/trustee-access-requests"

function TrusteeDashboard() {
  return (
    <div>
      <TrusteeAccessRequests />
    </div>
  )
}
```

### 3. Add Admin Dashboard

```tsx
import { AdminAccessRequests } from "@/components/access-requests/admin-access-requests"

function AdminDashboard() {
  return (
    <div>
      <AdminAccessRequests />
    </div>
  )
}
```

### 4. Filter Nominee View

Update nominee view queries to only show:
- Entries with `nominee_access = 'immediate'`
- OR entries with `admin_approved = true`
- AND if scheduled, `access_date <= current_date`

## Email Notifications

### Trustee Approval → Admin
- Subject: "Nominee Access Request - Trustee Approved"
- Includes: Collection, Record ID, Reason, Approval link

### Admin Approval → Nominees
- Subject: "New Information Available"
- Includes: Collection name, View link

## Migration
Run the migration to add the fields to your database:
```bash
supabase db push
```

Migration file: `supabase/migrations/20240322000000_add_nominee_notification_timing.sql`

## Future Enhancements
- [ ] Bulk access request creation (e.g., all "after_death" entries at once)
- [ ] Scheduled job to auto-create requests when access_date is reached
- [ ] Dashboard widget showing pending approvals count
- [ ] Audit log for all access grants
- [ ] Nominee notification preferences
- [ ] Emergency override for critical situations
