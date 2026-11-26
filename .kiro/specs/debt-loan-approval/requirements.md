# Requirements Document

## Introduction

This feature extends the existing Debts and Loans module in Legacy Keeper (Next.js + PocketBase) with three new capabilities:

1. **Interest tracking** — users can specify an interest percentage and cycle (weekly/monthly/yearly); the system auto-calculates the interest amount.
2. **Email notification** — when a debt/loan entry is created, the counterparty receives an email notification with approve/reject links, regardless of whether they are a registered user.
3. **Approval workflow** — the counterparty can approve or reject the entry via a tokenised link; once approved, the financial fields (amount, interest, amount due) become locked and an approval status badge is shown on the record.

The app uses Next.js server actions, PocketBase as the backend, and Brevo SMTP via Nodemailer for email delivery.

---

## Glossary

- **System**: The Legacy Keeper web application.
- **Debt_Loan_Entry**: A record in the `debts_loans` PocketBase collection representing money given to or received from a person.
- **Creator**: The authenticated user who creates a Debt_Loan_Entry.
- **Counterparty**: The person named in the Debt_Loan_Entry, identified by their email address.
- **Approval_Token**: A cryptographically random, single-use token stored on the Debt_Loan_Entry and embedded in notification emails.
- **Approval_Status**: The current state of counterparty acknowledgement for a Debt_Loan_Entry — one of `pending`, `approved`, or `rejected`.
- **Interest_Cycle**: The compounding/accrual period for interest — one of `weekly`, `monthly`, or `yearly`.
- **Interest_Amount**: The calculated interest value derived from principal × interest percentage × number of cycles elapsed.
- **Mailer**: The Nodemailer-based SMTP service configured with Brevo credentials.
- **Approval_Page**: A public Next.js page that processes an Approval_Token and records the counterparty's decision.

---

## Requirements

### Requirement 1: Person Email Field

**User Story:** As a Creator, I want to provide the counterparty's email address when creating a Debt_Loan_Entry, so that the System can send them a notification.

#### Acceptance Criteria

1. THE System SHALL include a required email input field labelled "Person Email" in the Add Debt/Loan form.
2. WHEN the Creator submits the form with an invalid email format, THE System SHALL display a validation error and prevent submission.
3. THE System SHALL store the counterparty email in the `person_email` field of the Debt_Loan_Entry.

---

### Requirement 2: Interest Percentage and Cycle Fields

**User Story:** As a Creator, I want to specify an interest rate and compounding cycle, so that the System can calculate the total interest owed.

#### Acceptance Criteria

1. THE System SHALL include an optional numeric input field labelled "Interest %" in the Add Debt/Loan form, accepting values between 0 and 100.
2. THE System SHALL include an optional select field labelled "Interest Cycle" with options: `weekly`, `monthly`, `yearly`.
3. WHEN the Creator provides an interest percentage and cycle, THE System SHALL auto-calculate the Interest_Amount as: `principal × (interest_percentage / 100) × cycles_elapsed`, where `cycles_elapsed` is computed from `start_date` to today using the selected Interest_Cycle.
4. THE System SHALL display the calculated Interest_Amount in a read-only field labelled "Interest Amount" that updates in real time as the Creator changes the interest percentage, cycle, or start date.
5. THE System SHALL store `interest_rate`, `interest_cycle`, and the calculated `interest` (amount) on the Debt_Loan_Entry.
6. IF the Creator leaves the interest percentage or cycle blank, THEN THE System SHALL store `null` for `interest_rate`, `interest_cycle`, and `interest`.

---

### Requirement 3: Approval Token Generation

**User Story:** As the System, I want to generate a unique approval token when a Debt_Loan_Entry is created, so that the Counterparty can securely approve or reject it.

#### Acceptance Criteria

1. WHEN a Debt_Loan_Entry is created, THE System SHALL generate a cryptographically random Approval_Token of at least 32 bytes encoded as a hex string.
2. THE System SHALL store the Approval_Token in the `approval_token` field of the Debt_Loan_Entry.
3. THE System SHALL set the initial `approval_status` of every new Debt_Loan_Entry to `pending`.
4. THE System SHALL set `is_locked` to `false` on every new Debt_Loan_Entry.

---

### Requirement 4: Email Notification on Entry Creation

**User Story:** As a Creator, I want the Counterparty to receive an email notification when I create a Debt_Loan_Entry, so that they are aware of the recorded obligation.

#### Acceptance Criteria

1. WHEN a Debt_Loan_Entry is successfully created, THE Mailer SHALL send a notification email to the address stored in `person_email`.
2. THE notification email SHALL include: the Creator's name, the transaction type (Given/Received), the principal amount, the start date, the purpose (if provided), and the calculated Interest_Amount (if applicable).
3. THE notification email SHALL include two action links — one to approve and one to reject — each embedding the Approval_Token as a query parameter.
4. THE notification email SHALL be sent regardless of whether the Counterparty is a registered user of the System.
5. IF the Mailer fails to send the email, THEN THE System SHALL log the error and still return a success response for the entry creation, so that the Creator's data is not lost.
6. THE notification email SHALL be sent from the configured `SMTP_FROM` address with the subject: `[Creator name] has recorded a debt/loan entry involving you`.

---

### Requirement 5: Approval Page

**User Story:** As a Counterparty, I want to approve or reject a Debt_Loan_Entry via the link in my email, so that I can acknowledge or dispute the recorded obligation.

#### Acceptance Criteria

1. THE System SHALL expose a public page at `/debt-loan-approval` that accepts `token` and `action` query parameters.
2. WHEN the Approval_Page receives a valid `token` and `action` of `approve`, THE System SHALL set `approval_status` to `approved` and `is_locked` to `true` on the matching Debt_Loan_Entry.
3. WHEN the Approval_Page receives a valid `token` and `action` of `reject`, THE System SHALL set `approval_status` to `rejected` on the matching Debt_Loan_Entry, leaving `is_locked` as `false`.
4. WHEN the Approval_Page receives a token that does not match any Debt_Loan_Entry, THE System SHALL display an error message: "This link is invalid or has already been used."
5. WHEN the Approval_Page receives a token for a Debt_Loan_Entry whose `approval_status` is already `approved` or `rejected`, THE System SHALL display a message indicating the entry has already been responded to.
6. THE Approval_Page SHALL display a confirmation message after a successful approve or reject action, including the person's name and the principal amount.
7. THE Approval_Page SHALL be accessible without authentication.

---

### Requirement 6: Field Locking After Approval

**User Story:** As a Creator, I want the financial fields to become read-only once a Debt_Loan_Entry is approved, so that the agreed terms cannot be altered unilaterally.

#### Acceptance Criteria

1. WHILE a Debt_Loan_Entry has `is_locked` equal to `true`, THE System SHALL render the `amount`, `interest_rate`, `interest_cycle`, and `interest` (amount) fields as read-only in the Edit Debt/Loan form.
2. WHILE a Debt_Loan_Entry has `is_locked` equal to `true`, THE System SHALL reject any server-side update request that attempts to modify `amount`, `interest_rate`, `interest_cycle`, or `interest`, returning an error: "This entry is locked after approval and cannot be modified."
3. WHILE a Debt_Loan_Entry has `is_locked` equal to `false`, THE System SHALL allow all fields to be edited normally.

---

### Requirement 7: Approval Status Display

**User Story:** As a Creator, I want to see the approval status of each Debt_Loan_Entry in the list and detail views, so that I know whether the Counterparty has acknowledged the entry.

#### Acceptance Criteria

1. THE System SHALL display the `approval_status` as a badge on each row in the Debts/Loans table, using distinct colours: yellow for `pending`, green for `approved`, red for `rejected`.
2. THE System SHALL display the `approval_status`, `person_email`, `interest_rate`, `interest_cycle`, and `interest` (amount) in the Debt/Loan Details modal.
3. WHEN a Debt_Loan_Entry has `is_locked` equal to `true`, THE System SHALL display a lock icon alongside the approval status badge in the table row.

---

### Requirement 8: PocketBase Schema Extension

**User Story:** As a developer, I want the `debts_loans` collection to store the new fields, so that all approval and interest data is persisted correctly.

#### Acceptance Criteria

1. THE System SHALL add the following fields to the `debts_loans` PocketBase collection: `person_email` (text), `interest_rate` (number, nullable), `interest_cycle` (text: weekly/monthly/yearly, nullable), `approval_token` (text, unique, nullable), `approval_status` (text: pending/approved/rejected, default `pending`), `is_locked` (boolean, default `false`).
2. THE System SHALL update the `DebtLoan` TypeScript type in `lib/pocketbase/types.ts` to include all new fields.
3. THE System SHALL update the `createDebtLoan` and `updateDebtLoan` server actions to read and write the new fields.
