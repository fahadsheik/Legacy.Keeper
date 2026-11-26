# Design Document: Debt/Loan Approval Workflow

## Overview

This feature extends the existing Debts and Loans module with three capabilities: interest rate tracking with auto-calculation, an email-based approval workflow using tokenised links, and field locking after counterparty approval.

The stack is Next.js (server actions) + PocketBase (backend) + Nodemailer/Brevo SMTP (email). No new infrastructure is introduced — the feature reuses the existing `sendMail` utility and PocketBase client.

---

## Architecture

```mermaid
flowchart TD
    A[Creator fills Add Debt/Loan form] --> B[createDebtLoan server action]
    B --> C[Generate approval_token via crypto.randomBytes]
    B --> D[Persist record to PocketBase debts_loans]
    D --> E[sendDebtLoanNotificationEmail]
    E --> F[Brevo SMTP via Nodemailer]
    F --> G[Counterparty inbox]
    G --> H[Counterparty clicks approve/reject link]
    H --> I[/debt-loan-approval page]
    I --> J[processDebtLoanApproval server action]
    J --> K{action?}
    K -- approve --> L[Set approval_status=approved, is_locked=true]
    K -- reject --> M[Set approval_status=rejected, is_locked=false]
    L --> N[Show confirmation UI]
    M --> N
```

The approval page is fully public (no auth required). The `processDebtLoanApproval` action looks up the record by `approval_token` directly via the PocketBase admin client, bypassing user auth.

---

## Components and Interfaces

### New utility: `lib/interest-calculator.ts`

```typescript
export type InterestCycle = "weekly" | "monthly" | "yearly"

export function calculateInterestAmount(
  principal: number,
  ratePercent: number,
  cycle: InterestCycle,
  startDate: Date,
  toDate: Date = new Date()
): number

export function cyclesElapsed(cycle: InterestCycle, startDate: Date, toDate: Date): number
```

### New server action: `processDebtLoanApproval`

Added to `app/actions/debts-loans.ts`:

```typescript
export async function processDebtLoanApproval(
  token: string,
  action: "approve" | "reject"
): Promise<
  | { success: true; person: string; amount: number; approvalStatus: "approved" | "rejected" }
  | { success: false; error: "invalid_token" | "already_responded" | "unknown"; message: string }
>
```

Uses the PocketBase admin client (not user-scoped) to find the record by `approval_token` and update it.

### New page: `app/debt-loan-approval/page.tsx`

A public server component that:
1. Reads `token` and `action` from `searchParams`
2. Calls `processDebtLoanApproval`
3. Renders a confirmation or error card

### Modified: `app/actions/debts-loans.ts`

- `createDebtLoan`: generates token, sets defaults, sends email (fire-and-forget with error logging)
- `updateDebtLoan`: checks `is_locked` before allowing writes to locked fields

### Modified components

| Component | Changes |
|---|---|
| `add-debt-loan-modal.tsx` | Add `person_email`, `interest_rate`, `interest_cycle` fields; real-time interest amount display |
| `edit-debt-loan-modal.tsx` | Disable locked fields when `is_locked=true`; add new fields |
| `debts-loans-table.tsx` | Add `approval_status` badge column; lock icon when `is_locked=true` |
| `details-debt-loan-modal.tsx` (renamed from `debt-loan-details-modal.tsx`) | Show `person_email`, `interest_rate`, `interest_cycle`, `approval_status` |

### New email template: `lib/email-templates.ts`

Add `debtLoanNotificationEmail(params)` function following the existing template pattern.

---

## Data Models

### PocketBase `debts_loans` collection — new fields

| Field | Type | Constraints | Default |
|---|---|---|---|
| `person_email` | text | required | — |
| `interest_rate` | number | nullable, 0–100 | null |
| `interest_cycle` | text | nullable, enum: weekly/monthly/yearly | null |
| `approval_token` | text | unique, nullable | null |
| `approval_status` | text | enum: pending/approved/rejected | `pending` |
| `is_locked` | bool | — | `false` |

### TypeScript type update — `lib/pocketbase/types.ts`

The `debts_loans` Row/Insert/Update interfaces gain:

```typescript
// Row additions
person_email: string
interest_rate: number | null
interest_cycle: "weekly" | "monthly" | "yearly" | null
approval_token: string | null
approval_status: "pending" | "approved" | "rejected"
is_locked: boolean

// Insert additions
person_email: string
interest_rate?: number | null
interest_cycle?: "weekly" | "monthly" | "yearly" | null
approval_token?: string | null
approval_status?: "pending" | "approved" | "rejected"
is_locked?: boolean

// Update additions (all optional)
person_email?: string
interest_rate?: number | null
interest_cycle?: "weekly" | "monthly" | "yearly" | null
approval_status?: "pending" | "approved" | "rejected"
is_locked?: boolean
```

Note: `approval_token` is intentionally omitted from Update — it is write-once at creation.

### Interest calculation

```
cycles_elapsed = floor(duration / cycle_duration)

where:
  duration       = toDate - startDate  (milliseconds)
  cycle_duration = 7 days (weekly) | 30 days (monthly) | 365 days (yearly)

interest_amount = principal × (interest_rate / 100) × cycles_elapsed
```

This is a simple flat-rate model (not compound). `cycles_elapsed` is always ≥ 0; if `startDate` is in the future, result is 0.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Email validation rejects non-email strings

*For any* string that does not conform to a valid email format (e.g. missing `@`, missing domain, empty string), the `person_email` validation function SHALL return an error and the form SHALL not submit.

**Validates: Requirements 1.2**

---

### Property 2: New entry defaults are correct

*For any* newly created Debt_Loan_Entry, the record fetched from PocketBase SHALL have `approval_status = "pending"`, `is_locked = false`, an `approval_token` that is a hex string of at least 64 characters, and `person_email` equal to the value supplied at creation.

**Validates: Requirements 1.3, 3.1, 3.2, 3.3, 3.4**

---

### Property 3: Interest calculation formula

*For any* principal > 0, interest rate in [0, 100], cycle in {weekly, monthly, yearly}, and start date ≤ today, the `calculateInterestAmount` function SHALL return `principal × (rate / 100) × cyclesElapsed(cycle, startDate, today)`, and the result SHALL be ≥ 0.

**Validates: Requirements 2.3**

---

### Property 4: Interest rate range validation

*For any* numeric value outside [0, 100], the interest rate input SHALL be considered invalid and the form SHALL prevent submission.

**Validates: Requirements 2.1**

---

### Property 5: Interest fields round-trip

*For any* Debt_Loan_Entry created with `interest_rate`, `interest_cycle`, and computed `interest` values, fetching the record back SHALL return the same `interest_rate`, `interest_cycle`, and `interest` values. When either field is omitted at creation, all three SHALL be `null` in the fetched record.

**Validates: Requirements 2.5, 2.6**

---

### Property 6: Approval token uniqueness

*For any* two independently created Debt_Loan_Entries, their `approval_token` values SHALL be different.

**Validates: Requirements 3.1**

---

### Property 7: Email dispatch on creation

*For any* successfully created Debt_Loan_Entry, the mailer SHALL be called exactly once with `to` equal to `person_email` and a subject matching `"[creator name] has recorded a debt/loan entry involving you"`.

**Validates: Requirements 4.1, 4.6**

---

### Property 8: Email content completeness

*For any* Debt_Loan_Entry, the rendered notification email HTML SHALL contain the creator's name, the transaction type, the principal amount, the start date, and both an approve link and a reject link each containing the `approval_token` as a query parameter.

**Validates: Requirements 4.2, 4.3**

---

### Property 9: Approve action sets locked state

*For any* Debt_Loan_Entry with `approval_status = "pending"`, calling `processDebtLoanApproval(token, "approve")` SHALL result in `approval_status = "approved"` and `is_locked = true` on the record.

**Validates: Requirements 5.2**

---

### Property 10: Reject action leaves unlocked

*For any* Debt_Loan_Entry with `approval_status = "pending"`, calling `processDebtLoanApproval(token, "reject")` SHALL result in `approval_status = "rejected"` and `is_locked = false` on the record.

**Validates: Requirements 5.3**

---

### Property 11: Approval is idempotent-guard (already responded)

*For any* Debt_Loan_Entry whose `approval_status` is already `"approved"` or `"rejected"`, calling `processDebtLoanApproval` with its token SHALL return `{ success: false, error: "already_responded" }` without modifying the record.

**Validates: Requirements 5.5**

---

### Property 12: Locked entry rejects financial field updates

*For any* Debt_Loan_Entry with `is_locked = true`, calling `updateDebtLoan` with a changed value for any of `amount`, `interest_rate`, `interest_cycle`, or `interest` SHALL return `{ success: false, error: "..." }` and the record SHALL remain unchanged.

**Validates: Requirements 6.2**

---

### Property 13: Unlocked entry accepts all field updates

*For any* Debt_Loan_Entry with `is_locked = false`, calling `updateDebtLoan` with valid values for any field SHALL return `{ success: true }` and the record SHALL reflect the new values.

**Validates: Requirements 6.3**

---

## Error Handling

| Scenario | Handling |
|---|---|
| Email send failure on creation | Catch error, log to console, return `{ success: true }` — entry is already persisted |
| Invalid/missing token on approval page | `processDebtLoanApproval` returns `{ error: "invalid_token" }`; page shows "This link is invalid or has already been used." |
| Token already used (status ≠ pending) | Returns `{ error: "already_responded" }`; page shows appropriate message |
| Update attempt on locked fields | `updateDebtLoan` returns `{ success: false, error: "This entry is locked after approval and cannot be modified." }` |
| Invalid email format | Client-side validation (HTML5 + regex) prevents submission; server action also validates before persisting |
| PocketBase unavailable | Existing error handling in server actions propagates the error to the caller |

---

## Testing Strategy

### Unit tests

Focus on specific examples and edge cases:

- `calculateInterestAmount` with known inputs (e.g. ₹10,000 at 12% monthly for 3 months = ₹3,600)
- `calculateInterestAmount` with `startDate` in the future returns 0
- `calculateInterestAmount` with 0% rate returns 0
- Email template renders with all required fields present
- Email template renders approve/reject links containing the token
- `processDebtLoanApproval` with an invalid token returns `invalid_token` error
- `processDebtLoanApproval` on an already-approved entry returns `already_responded`

### Property-based tests

Use **fast-check** (TypeScript-native PBT library). Each test runs a minimum of 100 iterations.

Each test is tagged with a comment in the format:
`// Feature: debt-loan-approval, Property N: <property text>`

| Property | Test description |
|---|---|
| P1: Email validation | Generate arbitrary strings; valid emails pass, invalid strings fail |
| P2: New entry defaults | Generate random entry inputs; fetch back and assert token format, status, lock state |
| P3: Interest calculation | Generate random (principal, rate, cycle, startDate); assert formula holds |
| P4: Interest rate range | Generate values outside [0,100]; assert validation rejects them |
| P5: Interest fields round-trip | Generate entries with/without interest fields; assert stored values match |
| P6: Token uniqueness | Generate N entries; assert all tokens are distinct |
| P7: Email dispatch | Generate random entry data; mock mailer; assert called with correct to/subject |
| P8: Email content | Generate random entry data; render template; assert all required fields present |
| P9: Approve sets locked | Generate pending entries; approve; assert status and lock |
| P10: Reject leaves unlocked | Generate pending entries; reject; assert status and lock |
| P11: Idempotence guard | Generate already-responded entries; re-process; assert error returned |
| P12: Locked rejects updates | Generate locked entries; attempt financial field update; assert error |
| P13: Unlocked accepts updates | Generate unlocked entries; update any field; assert success |

### Integration notes

- The approval page (`/debt-loan-approval`) requires no auth — verify it renders without a session cookie
- The `updateDebtLoan` server-side lock check must be tested independently of the UI (UI disabling is a UX convenience, not a security boundary)
