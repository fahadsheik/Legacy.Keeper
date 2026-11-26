# Nominee Access Timing with Approval Workflow - Implementation Summary

## What Was Implemented

A comprehensive nominee notification timing system with a trustee → admin approval workflow for restricted access.

## Key Features

### 1. Three Access Levels
- **Immediate** (default): Nominees see information right away
- **After Death**: Requires trustee + admin approval before nominees are informed
- **Scheduled**: Requires trustee + admin approval, nominees informed on set date

### 2. Approval Workflow
```
User creates entry with restricted access
    ↓
Trustee creates access request
    ↓
Trustee approves (auto if trustee creates)
    ↓
Super Admin receives notification
    ↓
Admin reviews and approves
    ↓
Record marked as accessible
    ↓
Nominees notified via email
```

### 3. Fallback Mechanism
- If no trustee is assigned → Admin acts as trustee
- Emergency access for hospitalization cases

## Changes Made

### 1. Database Migration
**File:** `supabase/migrations/20240322000000_add_nominee_notification_timing.sql`

**Added to all entry tables:**
- `nominee_access` - Access type (immediate/after_death/scheduled)
- `access_date` - Scheduled date (if applicable)
- `trustee_approved` - Boolean flag
- `admin_approved` - Boolean flag
- `access_granted_by` - User ID who granted access
- `access_granted_at` - Timestamp of access grant

**New table: `nominee_access_requests`**
- Tracks approval workflow
- Stores trustee and admin approval status
- Records reasons and timestamps
- Status tracking (pending → trustee_approved → admin_approved → completed)

**Affected Tables:**
- ✅ transactions
- ✅ deposits_investments
- ✅ insurance
- ✅ digital_accounts
- ✅ wills
- ✅ business_plans
- ✅ debts_loans

### 2. Backend - Server Actions

**File:** `app/actions/nominee-access-requests.ts`

New functions for approval workflow:
- `createAccessRequest()` - Trustee initiates access request
- `trusteeApproveAccessRequest()` - Trustee approval step
- `adminApproveAccessRequest()` - Admin final approval + notify nominees
- `rejectAccessRequest()` - Reject with reason
- `getTrusteeAccessRequests()` - Fetch pending requests for trustee
- `getAdminAccessRequests()` - Fetch trustee-approved requests for admin

**Updated action files:**
- `app/actions/transactions.ts`
- `app/actions/deposits-investments.ts`
- `app/actions/insurance.ts`
- `app/actions/digital-accounts.ts`
- `app/actions/will.ts`
- `app/actions/business-plans.ts`

All now accept and store:
- `nominee_access`
- `access_date`
- Default to 'immediate'

### 3. Frontend Components

**A. Nominee Access Selector**
`components/shared/nominee-access-selector.tsx`
- Radio buttons for three access options
- Date picker for scheduled access
- Info alert explaining approval requirement
- Hidden form inputs for submission

**B. Trustee Access Requests**
`components/access-requests/trustee-access-requests.tsx`
- Lists pending access requests
- Approve/reject functionality
- Shows request details and reason
- Forwards to admin upon approval

**C. Admin Access Requests**
`components/access-requests/admin-access-requests.tsx`
- Lists trustee-approved requests
- Final approval grants access
- Triggers nominee notifications
- Shows approval timeline

### 4. Example Integration

**File:** `components/transactions/add-transaction-modal.tsx`
- Integrated NomineeAccessSelector
- Added state management
- Updated submit handler
- Demonstrates proper usage

## Email Notifications

### 1. Trustee Approval → Super Admin
- Sent when trustee approves request
- Includes collection, record ID, reason
- Contains approval link

### 2. Admin Approval → Nominees
- Sent when admin grants access
- Notifies all accepted nominees
- Includes view link

## How to Use

### For Developers

**1. Apply the migration:**
```bash
supabase db push
```

**2. Add to entry forms:**
```tsx
import { NomineeAccessSelector } from "@/components/shared/nominee-access-selector"

const [nomineeAccess, setNomineeAccess] = useState("immediate")
const [accessDate, setAccessDate] = useState<string>()

<NomineeAccessSelector
  value={nomineeAccess}
  accessDate={accessDate}
  onChange={(access, date) => {
    setNomineeAccess(access)
    setAccessDate(date)
  }}
/>
```

**3. Add trustee dashboard:**
```tsx
import { TrusteeAccessRequests } from "@/components/access-requests/trustee-access-requests"

<TrusteeAccessRequests />
```

**4. Add admin dashboard:**
```tsx
import { AdminAccessRequests } from "@/components/access-requests/admin-access-requests"

<AdminAccessRequests />
```

**5. Filter nominee view:**
```typescript
// Only show entries where:
// - nominee_access = 'immediate'
// - OR admin_approved = true
// - AND (if scheduled) access_date <= current_date

const filter = `
  (nominee_access = "immediate") || 
  (admin_approved = true && (nominee_access != "scheduled" || access_date <= "${today}"))
`
```

### For Users

**Creating Entries:**
1. Fill out entry form as usual
2. Select nominee access timing:
   - Immediate (default) - no approval needed
   - After death - requires approval workflow
   - Scheduled - requires approval + date selection
3. Submit entry

**For Trustees:**
1. Navigate to trustee dashboard
2. Review pending access requests
3. Approve (forwards to admin) or reject with reason

**For Admins:**
1. Receive email notification when trustee approves
2. Navigate to admin dashboard
3. Review trustee-approved requests
4. Final approval grants nominee access and sends notifications

## Next Steps

### Required Integrations

1. **Update all entry forms** to include NomineeAccessSelector:
   - [ ] Deposits & Investments form
   - [ ] Insurance form
   - [ ] Digital Accounts form
   - [ ] Will form
   - [ ] Business Plans form
   - [ ] Debts & Loans form
   - [x] Transactions form (example done)

2. **Add dashboard pages:**
   - [ ] Trustee access requests page
   - [ ] Admin access requests page
   - [ ] Add to operations dashboard

3. **Update nominee view:**
   - [ ] Filter entries based on approval status
   - [ ] Hide restricted entries until approved
   - [ ] Respect scheduled dates

4. **Add navigation:**
   - [ ] Link to access requests in trustee menu
   - [ ] Link to access requests in admin menu
   - [ ] Badge showing pending count

### Optional Enhancements

- [ ] Bulk access request creation (all "after_death" entries)
- [ ] Scheduled job to auto-create requests when date reached
- [ ] Dashboard widget with pending approval counts
- [ ] Comprehensive audit logging
- [ ] Nominee notification preferences
- [ ] Emergency override mechanism
- [ ] Request history and analytics

## Testing Checklist

- [ ] Migration applies successfully
- [ ] Forms save nominee_access values correctly
- [ ] Immediate access works without approval
- [ ] Trustee can create access requests
- [ ] Admin receives notification on trustee approval
- [ ] Admin can approve/reject requests
- [ ] Nominees receive notification on admin approval
- [ ] Nominee view filters correctly
- [ ] Scheduled dates are respected
- [ ] Admin acts as trustee when no trustee assigned
- [ ] Email notifications are sent correctly

## Documentation

- **Feature Documentation:** `NOMINEE_ACCESS_TIMING.md`
- **Implementation Summary:** This file
- **Migration File:** `supabase/migrations/20240322000000_add_nominee_notification_timing.sql`
- **Server Actions:** `app/actions/nominee-access-requests.ts`
- **Components:** 
  - `components/shared/nominee-access-selector.tsx`
  - `components/access-requests/trustee-access-requests.tsx`
  - `components/access-requests/admin-access-requests.tsx`
