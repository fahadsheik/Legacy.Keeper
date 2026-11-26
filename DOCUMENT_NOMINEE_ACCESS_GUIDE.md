# Document Nominee Access - User Guide

## Overview

Users can now control when their nominees get access to uploaded documents and nominees receive email notifications when documents are shared with them.

## For Document Owners

### Adding a New Document with Nominee Access

1. **Navigate to Documents**
   ```
   Dashboard → Documents Store → Add Document
   ```

2. **Fill in Document Details**
   ```
   ┌─────────────────────────────────────────┐
   │ Add New Documents Store                 │
   ├─────────────────────────────────────────┤
   │ Document Title: [Tax Returns 2024    ] │
   │ Description:    [Annual tax documents] │
   │ Document Type:  [PDF ▼]                │
   │ Attach File:    [Choose File]          │
   └─────────────────────────────────────────┘
   ```

3. **Choose Nominee Access Timing**
   ```
   ┌─────────────────────────────────────────────────────┐
   │ Nominee Access Timing                               │
   ├─────────────────────────────────────────────────────┤
   │ ○ Inform nominees immediately (default)             │
   │   → Nominees notified right away                    │
   │                                                     │
   │ ○ Inform nominees only after death                  │
   │   → Requires trustee & admin approval               │
   │                                                     │
   │ ○ Schedule for a specific date                      │
   │   → Requires trustee & admin approval               │
   │   📅 [Select Date]                                  │
   └─────────────────────────────────────────────────────┘
   ```

4. **Submit**
   - Document is saved
   - If "immediate" selected: Nominees receive email notification

### Editing Document Access

1. **Open Edit Modal**
   ```
   Documents List → Click "Edit" on any document
   ```

2. **Update Access Settings**
   ```
   ┌─────────────────────────────────────────┐
   │ Edit Document                           │
   ├─────────────────────────────────────────┤
   │ Document Title: [Tax Returns 2024    ] │
   │ Description:    [Annual tax documents] │
   │ Document Type:  [PDF ▼]                │
   │                                         │
   │ Nominee Access Timing:                  │
   │ ● Inform nominees immediately           │ ← Changed
   │ ○ Inform nominees only after death      │
   │ ○ Schedule for a specific date          │
   └─────────────────────────────────────────┘
   ```

3. **Save Changes**
   - Document updated
   - If access changed to "immediate": Nominees receive email

## Access Timing Options

### 1. Immediate Access (Default)
```
┌──────────────────────────────────────────┐
│ ● Inform nominees immediately            │
└──────────────────────────────────────────┘

What happens:
✓ Document saved
✓ Email sent to all accepted nominees
✓ Nominees can view immediately
```

**Use when:**
- Document should be shared right away
- No restrictions needed
- Nominees need immediate access

### 2. After Death
```
┌──────────────────────────────────────────┐
│ ● Inform nominees only after death       │
│   ⚠️ Requires trustee & admin approval   │
└──────────────────────────────────────────┘

What happens:
✓ Document saved
✗ No email sent yet
⏳ Waiting for death verification

When death is reported:
1. Trustee reports incident
2. Admin approves
3. Nominees notified
4. Nominees can view document
```

**Use when:**
- Document contains sensitive information
- Should only be shared after death
- Part of legacy protocol

### 3. Scheduled Date
```
┌──────────────────────────────────────────┐
│ ● Schedule for a specific date           │
│   ⚠️ Requires trustee & admin approval   │
│   📅 [2025-12-31]                        │
└──────────────────────────────────────────┘

What happens:
✓ Document saved
✗ No email sent yet
⏳ Waiting for scheduled date

On scheduled date:
1. Trustee approves
2. Admin approves
3. Nominees notified
4. Nominees can view document
```

**Use when:**
- Document should be shared on specific date
- Time-sensitive information
- Planned disclosure

## Email Notifications

### What Nominees Receive

When a document is shared with immediate access:

```
┌─────────────────────────────────────────────────┐
│ From: Legacy Keeper <noreply@legacykeeper.com> │
│ To: nominee@example.com                         │
│ Subject: John Doe has added a document          │
├─────────────────────────────────────────────────┤
│                                                 │
│ Document Added                                  │
│                                                 │
│ Hi Sarah,                                       │
│                                                 │
│ John Doe has added a document titled           │
│ "Tax Returns 2024" on Legacy Keeper.           │
│                                                 │
│ You can view this document in your nominee      │
│ dashboard.                                      │
│                                                 │
│ ┌─────────────────┐                            │
│ │ View Documents  │                            │
│ └─────────────────┘                            │
│                                                 │
│ This is an automated notification from          │
│ Legacy Keeper.                                  │
└─────────────────────────────────────────────────┘
```

### When Emails Are Sent

| Action | Access Setting | Email Sent? |
|--------|---------------|-------------|
| Add document | Immediate | ✅ Yes |
| Add document | After death | ❌ No |
| Add document | Scheduled | ❌ No |
| Edit document | Change to immediate | ✅ Yes |
| Edit document | Change date | ✅ Yes |
| Edit document | No access change | ❌ No |

## For Nominees

### Receiving Notifications

1. **Check Email**
   ```
   📧 New email from Legacy Keeper
   Subject: John Doe has added a document
   ```

2. **Click "View Documents"**
   ```
   Opens: https://app.legacykeeper.com/dashboard/documents
   ```

3. **Login (if needed)**
   ```
   Switch role to: Nominee For John Doe
   ```

4. **View Document**
   ```
   Documents list shows all shared documents
   Click to view or download
   ```

### Nominee Dashboard View

```
┌─────────────────────────────────────────────────┐
│ Documents Store                                 │
│ Viewing documents shared by John Doe            │
├─────────────────────────────────────────────────┤
│ Title              Type    Date       Actions   │
├─────────────────────────────────────────────────┤
│ Tax Returns 2024   PDF     Jan 15    [View]    │
│ Insurance Policy   PDF     Jan 10    [View]    │
│ Property Deed      PDF     Jan 05    [View]    │
└─────────────────────────────────────────────────┘
```

## Visual Flow Diagrams

### Adding Document with Immediate Access

```
User uploads document
  ↓
Selects "Immediate" access
  ↓
Clicks "Submit"
  ↓
Document saved to database
  ↓
System fetches accepted nominees
  ↓
For each nominee:
  ↓
Send email notification
  ↓
Nominee receives email
  ↓
Nominee clicks "View Documents"
  ↓
Nominee sees document in dashboard
```

### Editing Document Access

```
User clicks "Edit" on document
  ↓
Changes access from "After death" to "Immediate"
  ↓
Clicks "Update"
  ↓
System compares old vs new access
  ↓
Access changed? → Yes
  ↓
Send email to nominees
  ↓
Nominees notified of update
```

### After Death Access Flow

```
User uploads document
  ↓
Selects "After death" access
  ↓
Document saved (no email sent)
  ↓
... time passes ...
  ↓
Trustee reports death
  ↓
Admin verifies and approves
  ↓
Legacy protocol activated
  ↓
Nominees notified
  ↓
Nominees can now view document
```

## Common Scenarios

### Scenario 1: Sharing Tax Documents Immediately

**Goal**: Share tax documents with spouse (nominee) right away

**Steps**:
1. Upload document: "Tax Returns 2024.pdf"
2. Select: "Inform nominees immediately"
3. Submit
4. ✅ Spouse receives email
5. ✅ Spouse can view document

### Scenario 2: Will Document After Death

**Goal**: Share will only after death

**Steps**:
1. Upload document: "Last Will and Testament.pdf"
2. Select: "Inform nominees only after death"
3. Submit
4. ❌ No email sent yet
5. ⏳ Document hidden until death verified

### Scenario 3: Birthday Message on Specific Date

**Goal**: Share birthday message on child's 18th birthday

**Steps**:
1. Upload document: "18th Birthday Letter.pdf"
2. Select: "Schedule for a specific date"
3. Choose date: "2030-06-15"
4. Submit
5. ❌ No email sent yet
6. ⏳ Will be shared on June 15, 2030

### Scenario 4: Updating Access for Existing Document

**Goal**: Change document from "after death" to "immediate"

**Steps**:
1. Find document in list
2. Click "Edit"
3. Change to: "Inform nominees immediately"
4. Click "Update"
5. ✅ Nominees receive email
6. ✅ Nominees can now view

## Tips and Best Practices

### For Document Owners

1. **Use Immediate Access for**:
   - Shared financial documents
   - Insurance policies
   - Property deeds
   - Medical records

2. **Use After Death Access for**:
   - Will and testament
   - Final wishes
   - Sensitive personal letters
   - Estate distribution plans

3. **Use Scheduled Access for**:
   - Birthday/anniversary messages
   - Time-capsule letters
   - Future instructions
   - Milestone messages

4. **Review Access Settings**:
   - Periodically review document access
   - Update as circumstances change
   - Remove outdated documents

### For Nominees

1. **Check Email Regularly**:
   - Watch for Legacy Keeper notifications
   - Don't miss important documents

2. **Login to Dashboard**:
   - Review shared documents
   - Download important files
   - Keep local copies if needed

3. **Respect Privacy**:
   - Only access documents shared with you
   - Don't share without permission
   - Maintain confidentiality

## Troubleshooting

### Email Not Received

**Problem**: Nominee didn't receive email notification

**Solutions**:
1. Check spam/junk folder
2. Verify nominee email address is correct
3. Ensure nominee status is "accepted"
4. Check if access is set to "immediate"

### Can't View Document

**Problem**: Nominee can't see document in dashboard

**Solutions**:
1. Verify logged in as nominee (not user)
2. Check role switcher in top right
3. Ensure access is granted (immediate or date passed)
4. Refresh page

### Access Not Updating

**Problem**: Changed access but nominees not notified

**Solutions**:
1. Verify changed to "immediate" access
2. Check if access date was changed
3. Ensure nominees are accepted
4. Try editing again

## Summary

✅ **Users can**:
- Upload documents with access control
- Choose when nominees get access
- Edit access settings anytime
- Nominees receive email notifications

✅ **Nominees can**:
- Receive email when documents shared
- View documents in dashboard
- Download shared files
- Access based on owner's settings

✅ **System handles**:
- Email notifications automatically
- Access control enforcement
- Multiple nominees
- Error handling

The document nominee access feature provides flexible control over when and how documents are shared with nominees, with automatic email notifications to keep everyone informed.
