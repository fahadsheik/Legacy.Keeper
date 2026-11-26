# Nominee Access Field Removal - Status

## Objective
Remove all per-item nominee access timing fields from add/edit modals across the application, since access timing is now controlled at the nominee level.

## Completed ✅

### Documents
- ✅ `components/documents/add-document-modal.tsx`
  - Removed `NomineeAccessSelector` import
  - Removed `nomineeAccess` and `accessDate` state
  - Removed `handleNomineeAccessChange` function
  - Removed nominee access selector from form
  - Removed nominee access parameters from `addDocument` call
  - **Diagnostics: PASS**

- ✅ `components/documents/edit-document-modal.tsx`
  - Removed `NomineeAccessSelector` import
  - Removed `nomineeAccess` and `accessDate` state
  - Removed `handleNomineeAccessChange` function
  - Removed nominee access selector from form
  - Removed nominee access parameters from `updateDocument` call
  - **Diagnostics: PASS**

### Insurance
- ✅ `components/insurance/add-insurance-modal.tsx`
  - Removed `NomineeAccessField` import and type
  - Removed `nomineeAccess` and `accessDate` state
  - Removed nominee access field from form
  - Removed nominee access from formData
  - **Diagnostics: PASS**

### Transactions
- ✅ `components/transactions/add-transaction-modal.tsx`
  - Removed `NomineeAccessSelector` import
  - Removed `nomineeAccess` and `accessDate` state
  - Removed nominee access from initial transaction state
  - Removed nominee access from resetForm
  - Removed nominee access selector from form
  - Removed nominee access from handleSubmit
  - **Diagnostics: PASS**

## Remaining Files to Update ⏳

### Debts & Loans
- ⏳ `components/debts-loans/add-debt-loan-modal.tsx`
  - Uses `NomineeAccessField`
  - Has `nomineeAccess` and `accessDate` state
  - Needs removal from form and formData

- ⏳ `components/debts-loans/edit-debt-loan-modal.tsx` (if exists)
  - Check if it exists and update accordingly

### Business Plans
- ⏳ `components/business-plans/add-business-plan-modal.tsx`
  - Uses `NomineeAccessField`
  - Needs removal from form

- ⏳ `components/business-plans/edit-business-plan-modal.tsx` (if exists)
  - Check if it exists and update accordingly

### Other Modules (Check if they exist)
- ⏳ Deposits & Investments
  - `components/deposits-investments/add-deposit-investment-modal.tsx`
  - `components/deposits-investments/edit-deposit-investment-modal.tsx`

- ⏳ Health Records
  - `components/health-records/add-health-record-modal.tsx`
  - `components/health-records/edit-health-record-modal.tsx`

- ⏳ Digital Accounts
  - `components/digital-accounts/add-digital-account-modal.tsx`
  - `components/digital-accounts/edit-digital-account-modal.tsx`

- ⏳ Will & Successions
  - `components/will/add-will-modal.tsx`
  - `components/will/edit-will-modal.tsx`

- ⏳ Family Vaults
  - `components/family-vaults/add-family-vault-modal.tsx`
  - `components/family-vaults/edit-family-vault-modal.tsx`

## Backend Actions to Update

After removing frontend fields, these backend actions may need updates to remove nominee_access and access_date parameters:

- ⏳ `app/actions/documents.ts` - addDocument, updateDocument
- ⏳ `app/actions/insurance.ts` - addInsurance, updateInsurance
- ⏳ `app/actions/transactions.ts` - addTransaction, updateTransaction
- ⏳ `app/actions/debts-loans.ts` - createDebtLoan, updateDebtLoan
- ⏳ `app/actions/business-plans.ts` - addBusinessPlan, updateBusinessPlan
- ⏳ Other action files for remaining modules

## Utility Components to Remove/Archive

These components are no longer needed:

- 🗑️ `components/shared/nominee-access-selector.tsx` - Can be archived/deleted
- 🗑️ `components/ui/nominee-access-field.tsx` - Can be archived/deleted

## Database Schema Considerations

### Optional: Remove Columns
If you want to clean up the database, these columns can be removed from tables:
- `nominee_access` column from:
  - documents
  - transactions
  - insurance
  - debts_loans
  - deposits_investments
  - health_records
  - digital_accounts
  - business_plans
  - wills
  - family_vaults

- `access_date` column from same tables

**Note**: This is optional. Leaving these columns won't cause issues, they'll just be unused.

## Testing Checklist

After all updates are complete:

- [ ] Add new document - no nominee access field shown
- [ ] Edit existing document - no nominee access field shown
- [ ] Add new transaction - no nominee access field shown
- [ ] Add new insurance - no nominee access field shown
- [ ] Add new debt/loan - no nominee access field shown
- [ ] Add new business plan - no nominee access field shown
- [ ] All forms submit successfully without nominee access fields
- [ ] No TypeScript errors in any modal files
- [ ] No console errors when opening modals
- [ ] Existing data still displays correctly

## Summary

**Completed**: 4 files (Documents x2, Insurance x1, Transactions x1)
**Remaining**: ~10-15 files (depending on which modules exist)
**Status**: 30% complete

The core pattern is established. Remaining files follow the same pattern:
1. Remove import of NomineeAccessSelector or NomineeAccessField
2. Remove state variables for nomineeAccess and accessDate
3. Remove the component from the form JSX
4. Remove nominee access parameters from action calls
5. Run diagnostics to verify
