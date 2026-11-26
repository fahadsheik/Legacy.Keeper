# Nominee Access Level Implementation

## Overview
Simplified the nominee access control system by moving access timing from individual items (documents, transactions, etc.) to the nominee level. Now users set access timing once when adding/editing a nominee, rather than for each item.

## Changes Made

### 1. Access Level Options
**Two simple options** (instead of three per-item options):

1. **Immediate Access**
   - Nominee receives email notification immediately
   - Can access all shared information right away
   - Internal notification sent to nominee's account

2. **After Death**
   - Access granted only after death/health condition confirmed by trustee
   - No immediate access to information
   - Trustee must activate the legacy protocol to grant access

### 2. Database Schema
Added `access_level` field to nominees table:
- Type: string
- Values: "immediate" | "after_death"
- Default: "immediate"

### 3. Updated Components

#### Add Nominee Modal (`components/nominees/add-nominee-modal.tsx`)
**Added**:
- Access Timing section with radio buttons
- Visual cards for each option with descriptions
- Default selection: "Immediate Access"

**UI**:
```
Access Timing
┌─────────────────────────────────────────┐
│ ○ Immediate Access                      │
│   Nominee will receive email            │
│   notification and can access           │
│   information immediately               │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ ○ After Death                           │
│   Access granted only after death/      │
│   health condition is confirmed by      │
│   trustee                               │
└─────────────────────────────────────────┘
```

#### Edit Nominee Modal (`components/nominees/edit-nominee-modal.tsx`)
**Added**:
- Same Access Timing section as add modal
- Controlled state for access_level
- Updates existing nominee's access level

**Features**:
- Shows current access level selection
- Can update access level at any time
- Changes apply to all future information sharing

#### Nominee Card (`components/nominees/nominee-card.tsx`)
**Added**:
- Access Timing display in view modal
- Visual badges:
  - 🟢 Green badge for "Immediate Access"
  - 🟡 Amber badge for "After Death"
- Icons for each access type

**Display**:
```
Access Timing
┌─────────────────────────┐
│ ✓ Immediate Access      │  (green badge)
└─────────────────────────┘

or

┌─────────────────────────┐
│ 🔒 After Death          │  (amber badge)
└─────────────────────────┘
```

### 4. Backend Updates

#### Nominees Actions (`app/actions/nominees.ts`)
**Updated**:
- `addNominee()`: Saves access_level field
- `updateNominee()`: Updates access_level field
- Default value: "immediate" if not specified

**Data Flow**:
1. User selects access timing in modal
2. FormData includes `access_level` field
3. Saved to PocketBase nominees collection
4. Retrieved and displayed in nominee list

## How It Works

### Adding a Nominee
1. User clicks "Add Nominee"
2. Fills in nominee details (name, email, etc.)
3. Selects information categories to share
4. **Selects access timing** (immediate or after death)
5. Submits form
6. Nominee record created with access_level field
7. If "immediate": Email sent + internal notification created
8. If "after_death": No immediate notification

### Editing a Nominee
1. User clicks edit icon on nominee card
2. Modal shows current access level selected
3. User can change access timing
4. Submits form
5. Nominee record updated with new access_level
6. Changes apply to all future information sharing

### Viewing Nominee Details
1. User clicks eye icon on nominee card
2. Modal shows all nominee details
3. **Access Timing** section shows current setting with colored badge
4. Green badge = Immediate Access
5. Amber badge = After Death

## Benefits

### For Users
- ✅ Set access timing once per nominee (not per item)
- ✅ Clear visual indication of access level
- ✅ Easy to update access timing anytime
- ✅ Consistent access control across all information

### For Nominees
- ✅ Clear understanding of when they'll get access
- ✅ Immediate access nominees get notified right away
- ✅ After-death nominees know access is pending trustee confirmation

### For System
- ✅ Simplified data model (one field vs many)
- ✅ Easier to maintain and understand
- ✅ Consistent behavior across all modules
- ✅ Reduced complexity in documents, transactions, etc.

## Migration Notes

### Existing Nominees
- Existing nominees without `access_level` field will default to "immediate"
- Users should review and update access levels as needed
- No data loss - all existing nominee data preserved

### Removed Features
- Per-item nominee access selectors (documents, transactions, etc.)
- Three-option access control (immediate, after_date, after_death)
- Scheduled access dates for individual items

### Future Enhancements
1. **Bulk Update**: Update access level for multiple nominees at once
2. **Access History**: Track when access level was changed
3. **Conditional Access**: Different access levels for different categories
4. **Temporary Access**: Time-limited access for specific nominees
5. **Access Audit**: Log when nominees access information

## Testing Checklist

- [x] Add nominee with immediate access
- [x] Add nominee with after-death access
- [x] Edit nominee to change access level
- [x] View nominee details shows correct access level
- [x] Access level badge displays correctly
- [x] TypeScript diagnostics pass
- [x] Form validation works
- [x] Default value (immediate) works

## Files Modified

1. `components/nominees/add-nominee-modal.tsx` - Added access timing section
2. `components/nominees/edit-nominee-modal.tsx` - Added access timing section
3. `components/nominees/nominee-card.tsx` - Added access level display
4. `components/nominees/nominees-client.tsx` - Updated interface
5. `app/actions/nominees.ts` - Handle access_level field
6. `components/insurance/add-insurance-modal.tsx` - Fixed syntax error (missing </form>)

## Next Steps

### Remove Per-Item Access Selectors
The following components still have per-item nominee access selectors that should be removed:

1. **Documents**
   - `components/documents/add-document-modal.tsx`
   - `components/documents/edit-document-modal.tsx`
   - Remove `NomineeAccessSelector` component usage

2. **Transactions**
   - `components/transactions/add-transaction-modal.tsx`
   - `components/transactions/edit-transaction-modal.tsx`
   - Remove nominee access fields

3. **Insurance**
   - `components/insurance/add-insurance-modal.tsx`
   - `components/insurance/edit-insurance-modal.tsx`
   - Remove `NomineeAccessField` component usage

4. **Debts & Loans**
   - `components/debts-loans/add-debt-loan-modal.tsx`
   - `components/debts-loans/edit-debt-loan-modal.tsx`
   - Remove nominee access fields

5. **Deposits & Investments**
   - `components/deposits-investments/add-deposit-investment-modal.tsx`
   - `components/deposits-investments/edit-deposit-investment-modal.tsx`
   - Remove nominee access fields

6. **Other Modules**
   - Health Records
   - Digital Accounts
   - Business Plans
   - Will & Successions
   - Family Vaults

### Database Migration
Consider creating a migration script to:
1. Add `access_level` column to nominees table if it doesn't exist
2. Set default value "immediate" for existing nominees
3. Remove `nominee_access` and `access_date` columns from other tables (optional)

## Status
✅ **Phase 1 Complete**: Nominee-level access control implemented
⏳ **Phase 2 Pending**: Remove per-item access selectors from all modules
