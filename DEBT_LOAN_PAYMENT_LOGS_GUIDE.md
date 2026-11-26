# Debt/Loan Payment Logs - User Guide

## Overview

The payment logging system allows users to track all payments made towards debts and loans, with automatic confirmation via email and real-time balance updates.

## How It Works

### For Borrowers (Who Owe Money)

1. **Log a Payment**
   - Open the debt/loan details
   - Enter payment amount
   - Add optional note
   - Click "Submit Payment for Confirmation"

2. **Wait for Confirmation**
   - Lender receives email
   - Payment shows as "Pending"
   - Amount Due doesn't change yet

3. **After Confirmation**
   - Lender clicks "Confirm Receipt"
   - Payment status → "Confirmed"
   - Amount Due automatically reduced
   - Statistics updated

### For Lenders (Who Lent Money)

1. **Receive Email**
   - Get notification when borrower logs payment
   - Email contains payment details

2. **Confirm or Reject**
   - Click "Confirm Receipt" if payment received
   - Click "Reject Payment" if not received

3. **Automatic Updates**
   - Amount Due reduced automatically
   - Loan marked as "Completed" when fully paid

## Visual Interface

### Payment Statistics Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│ Payment Log                                3 payments logged    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────┐│
│  │ Original     │  │ Total Paid   │  │ Pending      │  │ Amt │││
│  │ Amount       │  │              │  │              │  │ Due │││
│  │              │  │              │  │              │  │     │││
│  │  ₹10,000     │  │  ₹6,000      │  │  ₹2,000      │  │₹2,000││
│  │              │  │ 2 confirmed  │  │ 1 awaiting   │  │60%  │││
│  │              │  │              │  │              │  │paid │││
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Log New Payment Form

```
┌─────────────────────────────────────────────────────────────────┐
│ Log a Payment                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Amount Paid *          Note (optional)                         │
│  [e.g. 1000      ]      [e.g. May instalment        ]          │
│                                                                 │
│  [Submit Payment for Confirmation]                              │
│                                                                 │
│  ℹ️ The lender will receive an email to confirm receipt.       │
│     Amount Due updates automatically on confirmation.           │
└─────────────────────────────────────────────────────────────────┘
```

### Payment History

```
┌─────────────────────────────────────────────────────────────────┐
│ Payment History                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✓  ₹3,000 — First installment              [Confirmed]        │
│     by John Doe · paid 15 Jan 2024, 2:30 PM                    │
│                                                                 │
│  ✓  ₹3,000 — Second installment             [Confirmed]        │
│     by John Doe · paid 15 Feb 2024, 3:15 PM                    │
│                                                                 │
│  ⏱  ₹2,000 — Third installment              [Pending]          │
│     by John Doe · paid 15 Mar 2024, 1:45 PM                    │
│                                                                 │
│  ✗  ₹1,000 — Disputed payment                [Rejected]        │
│     by John Doe · paid 10 Mar 2024, 10:00 AM                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Step-by-Step Guide

### Scenario 1: Borrower Logs a Payment

**Initial State**:
- Loan Amount: ₹10,000
- Amount Due: ₹10,000
- Payments: 0

**Step 1: Open Debt/Loan Details**
```
Dashboard → Debts & Loans → Click "Update" on loan
```

**Step 2: Scroll to Payment Log Section**
```
Only visible if loan is approved (locked)
```

**Step 3: Enter Payment Details**
```
Amount Paid: 3000
Note: First installment
```

**Step 4: Submit**
```
Click "Submit Payment for Confirmation"
```

**Result**:
```
✓ Payment logged
✓ Email sent to lender
✓ Payment shows as "Pending"
✓ Statistics updated:
  - Total Paid: ₹0 (still pending)
  - Pending: ₹3,000
  - Amount Due: ₹10,000 (unchanged)
```

### Scenario 2: Lender Confirms Payment

**Step 1: Check Email**
```
Subject: Payment Confirmation Required — ₹3,000

Hi [Lender Name],

John Doe has logged a payment of ₹3,000 for the loan.

Note: First installment

Original Amount: ₹10,000
Remaining After This Payment: ₹7,000

[Confirm Receipt]  [Reject Payment]
```

**Step 2: Click "Confirm Receipt"**
```
Opens confirmation page:
✅ Payment Confirmed
You have confirmed receipt of ₹3,000.
The remaining balance has been updated.
```

**Result**:
```
✓ Payment status → "Confirmed"
✓ Amount Due → ₹7,000
✓ Statistics updated:
  - Total Paid: ₹3,000
  - Pending: ₹0
  - Amount Due: ₹7,000
  - 30% paid
```

### Scenario 3: Multiple Payments

**Payment 1**: ₹3,000 (Confirmed)
```
Original: ₹10,000
Paid: ₹3,000
Due: ₹7,000
```

**Payment 2**: ₹3,000 (Confirmed)
```
Original: ₹10,000
Paid: ₹6,000
Due: ₹4,000
```

**Payment 3**: ₹2,000 (Pending)
```
Original: ₹10,000
Paid: ₹6,000
Pending: ₹2,000
Due: ₹4,000 (will be ₹2,000 after confirmation)
```

**Payment 4**: ₹2,000 (Confirmed)
```
Original: ₹10,000
Paid: ₹8,000
Due: ₹2,000
```

**Payment 5**: ₹2,000 (Confirmed)
```
Original: ₹10,000
Paid: ₹10,000
Due: ₹0
Status: Completed ✓
```

## Payment Status Indicators

### Confirmed ✓
```
┌─────────────────────────────────────────┐
│ ✓  ₹3,000 — Payment note   [Confirmed] │
│    by John Doe · paid Jan 15, 2:30 PM  │
└─────────────────────────────────────────┘

Meaning: Lender confirmed receipt
Effect: Amount Due reduced
Color: Green
```

### Pending ⏱
```
┌─────────────────────────────────────────┐
│ ⏱  ₹2,000 — Payment note   [Pending]   │
│    by John Doe · paid Mar 15, 1:45 PM  │
└─────────────────────────────────────────┘

Meaning: Awaiting lender confirmation
Effect: No change to Amount Due yet
Color: Yellow
```

### Rejected ✗
```
┌─────────────────────────────────────────┐
│ ✗  ₹1,000 — Payment note   [Rejected]  │
│    by John Doe · paid Mar 10, 10:00 AM │
└─────────────────────────────────────────┘

Meaning: Lender did not receive payment
Effect: No change to Amount Due
Color: Red
```

## Statistics Explained

### Original Amount
```
The initial loan/debt amount
Never changes
```

### Total Paid
```
Sum of all CONFIRMED payments
Only includes confirmed, not pending
Updates when lender confirms
```

### Pending
```
Sum of all payments awaiting confirmation
Reduces when lender confirms or rejects
```

### Amount Due
```
Current remaining balance
Formula: Original - Total Paid
Updates automatically on confirmation
```

### Percentage Paid
```
(Total Paid / Original Amount) × 100
Shows progress towards full repayment
```

## Email Templates

### Payment Confirmation Email

```
From: Legacy Keeper <noreply@legacykeeper.com>
To: lender@example.com
Subject: Payment Confirmation Required — ₹3,000

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Payment Confirmation Required

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Hi [Lender Name],

John Doe has logged a payment of ₹3,000 for the loan.

Payment Details:
• Amount: ₹3,000
• Note: First installment
• Date: 15 Jan 2024, 2:30 PM

Loan Summary:
• Original Amount: ₹10,000
• Remaining After This Payment: ₹7,000

Please confirm if you have received this payment:

┌─────────────────┐  ┌─────────────────┐
│ Confirm Receipt │  │ Reject Payment  │
└─────────────────┘  └─────────────────┘

This is an automated notification from Legacy Keeper.
```

## Common Scenarios

### Scenario: Installment Payments

**Loan**: ₹10,000 to be paid in 5 installments of ₹2,000

**Month 1**:
```
Log: ₹2,000 → Pending
Confirm: ₹2,000 → Confirmed
Due: ₹8,000
```

**Month 2**:
```
Log: ₹2,000 → Pending
Confirm: ₹2,000 → Confirmed
Due: ₹6,000
```

**Month 3**:
```
Log: ₹2,000 → Pending
Confirm: ₹2,000 → Confirmed
Due: ₹4,000
```

**Month 4**:
```
Log: ₹2,000 → Pending
Confirm: ₹2,000 → Confirmed
Due: ₹2,000
```

**Month 5**:
```
Log: ₹2,000 → Pending
Confirm: ₹2,000 → Confirmed
Due: ₹0
Status: Completed ✓
```

### Scenario: Partial Payments

**Loan**: ₹10,000

**Payment 1**: ₹1,500
```
Due: ₹8,500
```

**Payment 2**: ₹2,000
```
Due: ₹6,500
```

**Payment 3**: ₹3,000
```
Due: ₹3,500
```

**Payment 4**: ₹3,500
```
Due: ₹0
Completed ✓
```

### Scenario: Disputed Payment

**Payment Logged**: ₹2,000
```
Status: Pending
```

**Lender Checks**: No payment received
```
Clicks "Reject Payment"
Status: Rejected
```

**Borrower**: Checks bank statement
```
Finds error, logs correct payment
New payment: ₹2,000
Status: Pending
```

**Lender**: Confirms new payment
```
Status: Confirmed
Due: Reduced by ₹2,000
```

## Troubleshooting

### Issue: Can't See Payment Log Section

**Reason**: Loan not approved yet

**Solution**:
1. Check approval status
2. Wait for counterparty to approve
3. Once approved, payment log appears

### Issue: Payment Not Reducing Amount Due

**Reason**: Payment still pending confirmation

**Solution**:
1. Check payment status
2. If "Pending", wait for lender confirmation
3. Contact lender if needed

### Issue: Lender Didn't Receive Email

**Solutions**:
1. Check spam/junk folder
2. Verify lender email is correct
3. Resend by logging payment again
4. Contact support

### Issue: Wrong Payment Amount

**Solution**:
1. If pending: Contact lender to reject
2. Log correct payment amount
3. If confirmed: Log adjustment payment

## Best Practices

### For Borrowers

1. **Add Notes**: Always add payment notes for clarity
2. **Keep Records**: Screenshot payment confirmations
3. **Follow Up**: If no confirmation in 24 hours, contact lender
4. **Regular Payments**: Log payments promptly after making them

### For Lenders

1. **Check Email**: Regularly check for payment confirmations
2. **Verify First**: Confirm payment received before clicking confirm
3. **Respond Quickly**: Confirm or reject within 24 hours
4. **Keep Records**: Save confirmation emails

## Summary

The payment logging system provides:
- ✅ Real-time payment tracking
- ✅ Automatic balance calculation
- ✅ Email confirmation workflow
- ✅ Visual statistics dashboard
- ✅ Complete payment history
- ✅ Status indicators for all payments

Users can easily track loan repayment progress, see confirmed vs pending payments, and maintain accurate records of all transactions.
