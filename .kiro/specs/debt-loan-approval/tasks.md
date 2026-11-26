# Implementation Plan: Debt/Loan Approval Workflow

## Overview

Extend the existing Debts and Loans module with interest rate tracking, an email-based approval workflow using tokenised links, and field locking after counterparty approval. Implementation follows the existing Next.js server actions + PocketBase + Nodemailer/Brevo stack.

## Tasks

- [x] 1. Extend TypeScript types and PocketBase schema
  - [x] 1.1 Update `DebtLoan` Row/Insert/Update interfaces in `lib/pocketbase/types.ts` to add `person_email`, `interest_rate`, `interest_cycle`, `approval_token`, `approval_status`, and `is_locked` fields
    - Follow the exact field types and nullability defined in the design data model
    - Omit `approval_token` from the Update interface (write-once)
    - _Requirements: 8.1, 8.2_
  - [x] 1.2 Create a PocketBase migration or admin script to add the new fields to the `debts_loans` collection
    - `person_email` (text, required), `interest_rate` (number, nullable), `interest_cycle` (text enum, nullable), `approval_token` (text, unique, nullable), `approval_status` (text enum, default `pending`), `is_locked` (bool, default `false`)
    - _Requirements: 8.1_

- [x] 2. Implement interest calculation utility
  - [x] 2.1 Create `lib/interest-calculator.ts` with `calculateInterestAmount` and `cyclesElapsed` functions
    - Export `InterestCycle` type (`"weekly" | "monthly" | "yearly"`)
    - `cyclesElapsed`: floor of duration divided by cycle duration (7/30/365 days in ms)
    - `calculateInterestAmount`: returns `principal × (rate/100) × cyclesElapsed`; result always ≥ 0; if `startDate` is in the future return 0
    - _Requirements: 2.3_
  - [ ]* 2.2 Write property test for interest calculation formula (Property 3)
    - **Property 3: Interest calculation formula**
    - **Validates: Requirements 2.3**
    - Use fast-check; generate arbitrary `(principal > 0, rate ∈ [0,100], cycle, startDate ≤ today)`; assert result equals formula and is ≥ 0
  - [ ]* 2.3 Write unit tests for `calculateInterestAmount` edge cases
    - Known input: ₹10,000 at 12% monthly for 3 months = ₹3,600
    - `startDate` in the future returns 0
    - 0% rate returns 0
    - _Requirements: 2.3_

- [x] 3. Add email notification template
  - [x] 3.1 Add `debtLoanNotificationEmail(params)` function to `lib/email-templates.ts`
    - Params: `creatorName`, `transactionType`, `amount`, `startDate`, `purpose`, `interestAmount`, `approveUrl`, `rejectUrl`
    - HTML must include creator name, transaction type, principal, start date, purpose (if provided), interest amount (if applicable), and both approve/reject links each containing the `approval_token` as a query param
    - Follow the existing template pattern in the file
    - _Requirements: 4.2, 4.3, 4.6_
  - [ ]* 3.2 Write property test for email content completeness (Property 8)
    - **Property 8: Email content completeness**
    - **Validates: Requirements 4.2, 4.3**
    - Use fast-check; generate random entry data; render template; assert all required fields and both links with token are present in the HTML

- [x] 4. Update `createDebtLoan` server action
  - [x] 4.1 Modify `createDebtLoan` in `app/actions/debts-loans.ts` to accept and persist `person_email`, `interest_rate`, `interest_cycle`, and computed `interest`; generate `approval_token` via `crypto.randomBytes(32).toString("hex")`; set `approval_status = "pending"` and `is_locked = false`
    - Validate `person_email` format server-side before persisting
    - If interest fields are blank, store `null` for `interest_rate`, `interest_cycle`, and `interest`
    - _Requirements: 1.3, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 8.3_
  - [x] 4.2 After persisting the record, call `sendDebtLoanNotificationEmail` (fire-and-forget): send to `person_email` with subject `"[Creator name] has recorded a debt/loan entry involving you"` using `debtLoanNotificationEmail` template; catch errors, log to console, do not fail the action
    - _Requirements: 4.1, 4.4, 4.5, 4.6_
  - [ ]* 4.3 Write property test for new entry defaults (Property 2)
    - **Property 2: New entry defaults are correct**
    - **Validates: Requirements 1.3, 3.1, 3.2, 3.3, 3.4**
    - Use fast-check; generate random valid creation inputs; assert fetched record has `approval_status = "pending"`, `is_locked = false`, `approval_token` is hex ≥ 64 chars, `person_email` matches input
  - [ ]* 4.4 Write property test for approval token uniqueness (Property 6)
    - **Property 6: Approval token uniqueness**
    - **Validates: Requirements 3.1**
    - Generate N entries; assert all `approval_token` values are distinct
  - [ ]* 4.5 Write property test for email dispatch on creation (Property 7)
    - **Property 7: Email dispatch on creation**
    - **Validates: Requirements 4.1, 4.6**
    - Mock mailer; generate random entry data; assert mailer called exactly once with correct `to` and subject
  - [ ]* 4.6 Write property test for interest fields round-trip (Property 5)
    - **Property 5: Interest fields round-trip**
    - **Validates: Requirements 2.5, 2.6**
    - Generate entries with and without interest fields; assert stored values match inputs; null inputs yield null stored values

- [x] 5. Update `updateDebtLoan` server action with lock enforcement
  - [x] 5.1 Modify `updateDebtLoan` in `app/actions/debts-loans.ts` to check `is_locked` before writing; if `is_locked = true` and the update touches `amount`, `interest_rate`, `interest_cycle`, or `interest`, return `{ success: false, error: "This entry is locked after approval and cannot be modified." }` without persisting
    - _Requirements: 6.2, 6.3, 8.3_
  - [ ]* 5.2 Write property test for locked entry rejects financial field updates (Property 12)
    - **Property 12: Locked entry rejects financial field updates**
    - **Validates: Requirements 6.2**
    - Use fast-check; generate locked entries; attempt update on any financial field; assert error returned and record unchanged
  - [ ]* 5.3 Write property test for unlocked entry accepts all field updates (Property 13)
    - **Property 13: Unlocked entry accepts all field updates**
    - **Validates: Requirements 6.3**
    - Use fast-check; generate unlocked entries; update any field with valid values; assert success and record reflects new values

- [x] 6. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement `processDebtLoanApproval` server action
  - [x] 7.1 Add `processDebtLoanApproval(token, action)` to `app/actions/debts-loans.ts`
    - Use PocketBase admin client to find record by `approval_token`
    - If not found: return `{ success: false, error: "invalid_token" }`
    - If `approval_status` is already `approved` or `rejected`: return `{ success: false, error: "already_responded" }`
    - If `action = "approve"`: set `approval_status = "approved"`, `is_locked = true`
    - If `action = "reject"`: set `approval_status = "rejected"`, `is_locked = false`
    - Return `{ success: true, person, amount, approvalStatus }`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  - [ ]* 7.2 Write property test for approve action sets locked state (Property 9)
    - **Property 9: Approve action sets locked state**
    - **Validates: Requirements 5.2**
    - Use fast-check; generate pending entries; call approve; assert `approval_status = "approved"` and `is_locked = true`
  - [ ]* 7.3 Write property test for reject action leaves unlocked (Property 10)
    - **Property 10: Reject action leaves unlocked**
    - **Validates: Requirements 5.3**
    - Use fast-check; generate pending entries; call reject; assert `approval_status = "rejected"` and `is_locked = false`
  - [ ]* 7.4 Write property test for idempotence guard (Property 11)
    - **Property 11: Approval is idempotent-guard**
    - **Validates: Requirements 5.5**
    - Use fast-check; generate already-responded entries; re-call `processDebtLoanApproval`; assert `{ success: false, error: "already_responded" }` and record unchanged
  - [ ]* 7.5 Write unit tests for `processDebtLoanApproval` error cases
    - Invalid token returns `invalid_token` error
    - Already-approved entry returns `already_responded`
    - _Requirements: 5.4, 5.5_

- [x] 8. Create public approval page
  - [x] 8.1 Create `app/debt-loan-approval/page.tsx` as a public server component
    - Read `token` and `action` from `searchParams`
    - Call `processDebtLoanApproval(token, action)`
    - On success: render confirmation card with person name and principal amount
    - On `invalid_token`: render "This link is invalid or has already been used."
    - On `already_responded`: render appropriate already-responded message
    - Page must be accessible without authentication (no auth guard)
    - _Requirements: 5.1, 5.4, 5.5, 5.6, 5.7_

- [x] 9. Update Add Debt/Loan modal
  - [x] 9.1 Modify `add-debt-loan-modal.tsx` to add `person_email` required input, `interest_rate` optional numeric input (0–100), and `interest_cycle` optional select (`weekly`/`monthly`/`yearly`)
    - Add client-side email format validation (HTML5 + regex); show error and prevent submit on invalid format
    - Add read-only "Interest Amount" field that recalculates in real time using `calculateInterestAmount` when `interest_rate`, `interest_cycle`, or `start_date` changes
    - Pass all new fields to `createDebtLoan` server action
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4_
  - [ ]* 9.2 Write property test for email validation (Property 1)
    - **Property 1: Email validation rejects non-email strings**
    - **Validates: Requirements 1.2**
    - Use fast-check; generate arbitrary strings; assert valid emails pass and non-email strings fail validation
  - [ ]* 9.3 Write property test for interest rate range validation (Property 4)
    - **Property 4: Interest rate range validation**
    - **Validates: Requirements 2.1**
    - Use fast-check; generate numeric values outside [0, 100]; assert validation rejects them

- [x] 10. Update Edit Debt/Loan modal
  - [x] 10.1 Modify `edit-debt-loan-modal.tsx` to add `person_email`, `interest_rate`, `interest_cycle`, and read-only `interest` (amount) fields; disable `amount`, `interest_rate`, `interest_cycle`, and `interest` fields when `is_locked = true`
    - Pass updated fields to `updateDebtLoan` server action
    - Show user-facing error if server returns locked error
    - _Requirements: 6.1, 6.3_

- [x] 11. Update Debts/Loans table and details modal
  - [x] 11.1 Modify `debts-loans-table.tsx` to add an `approval_status` badge column (yellow=pending, green=approved, red=rejected) and a lock icon on rows where `is_locked = true`
    - _Requirements: 7.1, 7.3_
  - [x] 11.2 Update the debt/loan details modal (rename `debt-loan-details-modal.tsx` to `details-debt-loan-modal.tsx` if not already done) to display `person_email`, `interest_rate`, `interest_cycle`, `interest` (amount), and `approval_status`
    - _Requirements: 7.2_

- [x] 12. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations per property
- The approval page at `/debt-loan-approval` requires no auth — the `processDebtLoanApproval` action uses the PocketBase admin client
- Server-side lock enforcement in `updateDebtLoan` is the security boundary; UI disabling is a UX convenience only
