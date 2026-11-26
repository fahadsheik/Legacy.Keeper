# Nominee/Trustee Signup Name Fix

## Problem
When nominees or trustees accepted invitations and signed up for accounts, their names were showing as "default admin" or generic fallbacks instead of their actual names from the invitation.

## Root Cause
The signup flow was redirecting to `/registration` (a payment page) instead of a proper signup form. There was no mechanism to pass the nominee/trustee name and email from the invitation to the account creation process.

## Solution

### 1. Created New Signup Page (`app/signup/page.tsx`)
- Dedicated signup form with all necessary fields (name, email, password, phone, dob, gender)
- Accepts URL parameters to pre-fill nominee/trustee information:
  - `name`: Pre-filled from invitation
  - `email`: Pre-filled from invitation (read-only)
  - `role`: "nominee" or "trustee"
  - `token`: Invitation token for role assignment
- After successful signup, assigns the appropriate role and redirects to the correct dashboard

### 2. Updated Nominee Onboarding Flow
**File: `app/nominee-onboarding/accepted/page.tsx`**
- Changed "Sign Up" button to redirect to `/signup` with pre-filled data
- Passes nominee name, email, role, and token as URL parameters

### 3. Updated Trustee Onboarding Flow
**Files:**
- `components/dashboard/trustee-hub-content.tsx`: Updated "Sign Up" tab button
- `app/trustee-hub/page.tsx`: Updated sidebar links to redirect to signup

All trustee signup links now pass trustee name, email, role, and token to the signup page.

### 4. Enhanced Role Assignment API
**File: `app/api/set-role/route.ts`**
- Extended to handle database role assignment for nominees and trustees
- When a user signs up with a role and token:
  1. Looks up the nominee/trustee record by token
  2. Gets the related user (owner) ID
  3. Creates a `user_roles` entry linking the new user to the owner
  4. Sets the role cookie for session management

## How It Works

### Nominee Flow:
1. User receives invitation email with token
2. Clicks link → `/nominee-onboarding?token=X`
3. Accepts invitation → `/nominee-onboarding/accepted?token=X`
4. Clicks "Sign Up" → `/signup?name=John&email=john@example.com&role=nominee&token=X`
5. Fills out signup form (name pre-filled, email read-only)
6. Submits → Account created with correct name
7. Role assigned via `/api/set-role`
8. Redirected back to `/nominee-onboarding/accepted?token=X`

### Trustee Flow:
1. User receives invitation email with token
2. Clicks link → `/trustee-onboarding?token=X`
3. Accepts invitation → `/trustee-hub?token=X`
4. Clicks "Sign Up" → `/signup?name=Jane&email=jane@example.com&role=trustee&token=X`
5. Fills out signup form (name pre-filled, email read-only)
6. Submits → Account created with correct name
7. Role assigned via `/api/set-role`
8. Redirected back to `/trustee-hub?token=X`

## Benefits
1. **Correct Names**: User accounts are created with the actual nominee/trustee names from invitations
2. **Better UX**: Pre-filled forms reduce friction and errors
3. **Proper Role Assignment**: Nominees and trustees are automatically assigned the correct roles in the database
4. **Consistent Flow**: Both nominees and trustees follow the same pattern

## Files Changed
1. `app/signup/page.tsx` - NEW: Dedicated signup page
2. `app/nominee-onboarding/accepted/page.tsx` - Updated signup redirect
3. `components/dashboard/trustee-hub-content.tsx` - Updated signup redirect
4. `app/trustee-hub/page.tsx` - Updated sidebar links
5. `app/api/set-role/route.ts` - Enhanced role assignment logic

## Testing Checklist
- [ ] Nominee accepts invitation and signs up → Name displays correctly
- [ ] Trustee accepts invitation and signs up → Name displays correctly
- [ ] Top bar shows correct user name after signup
- [ ] Role switcher shows correct nominee/trustee relationships
- [ ] Email field is pre-filled and read-only during signup
- [ ] Name field is pre-filled but editable during signup
- [ ] After signup, user is redirected to appropriate dashboard
- [ ] Role is correctly assigned in database (check `user_roles` table)
