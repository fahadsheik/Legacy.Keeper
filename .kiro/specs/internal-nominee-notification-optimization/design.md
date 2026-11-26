# Design Document: Internal Nominee Notification Optimization

## Overview

This design optimizes the nominee notification system by detecting whether nominees are internal users (registered in the system) or external users, and routing notifications accordingly. Internal nominees will receive in-app notifications instead of emails, reducing email noise while maintaining visibility through their dashboard. External nominees will continue receiving email notifications as before.

The implementation modifies the existing `notifyNomineesAboutFinanceUpdate` function in `app/actions/nominee-notifications.ts` to:
1. Check if each nominee's email exists in the users table using the existing `getUserByEmail` helper
2. Create in-app notifications for internal nominees using the existing `createInternalNotification` function
3. Send email notifications only to external nominees
4. Maintain all existing access control rules and error handling

This approach follows the established pattern in `app/api/special-messages/send-immediate/route.ts`, which successfully handles internal vs external user detection and dual notification routing.

## Architecture

### Component Overview

The notification system consists of three main components:

1. **Notification Trigger**: The `notifyNomineesAboutFinanceUpdate` function in `app/actions/nominee-notifications.ts`
2. **User Detection**: The `getUserByEmail` helper from `app/actions/internal-notifications.ts`
3. **Notification Delivery**: 
   - `createInternalNotification` for in-app notifications (from `app/actions/internal-notifications.ts`)
   - `sendMail` for email notifications (from `lib/mailer.ts`)

### Data Flow

```mermaid
graph TD
    A[Finance/Financial Planning Update] --> B[notifyNomineesAboutFinanceUpdate]
    B --> C[Get Nominees with Immediate Access]
    C --> D[Filter by Access Categories]
    D --> E{For Each Eligible Nominee}
    E --> F[getUserByEmail]
    F --> G{User Exists?}
    G -->|Yes - Internal| H[createInternalNotification]
    G -->|No - External| I[sendMail]
    H --> J[Log Success/Failure]
    I --> J
    J --> K{More Nominees?}
    K -->|Yes| E
    K -->|No| L[Complete]
```

### Integration Points

- **Input**: Called from various finance/financial planning action files when data is added or updated
- **Dependencies**:
  - `getUserByEmail` from `app/actions/internal-notifications.ts`
  - `createInternalNotification` from `app/actions/internal-notifications.ts`
  - `sendMail` from `lib/mailer.ts`
  - PocketBase client for database access
- **Output**: Notifications delivered via appropriate channel (in-app or email)

## Components and Interfaces

### Modified Function: notifyNomineesAboutFinanceUpdate

**Location**: `app/actions/nominee-notifications.ts`

**Interface**:
```typescript
interface NotificationConfig {
  userId: string
  itemTitle: string
  itemType: "document" | "will" | "business plan" | "debt/loan" | "deposit/investment" | "insurance"
  action: "added" | "updated"
  category: "Finance" | "Financial Planning" | "Family"
  dashboardPath: string
}

async function notifyNomineesAboutFinanceUpdate(config: NotificationConfig): Promise<void>
```

**Behavior Changes**:
1. After filtering eligible nominees, iterate through each nominee
2. For each nominee, call `getUserByEmail(nominee.email)` to check if they are internal
3. If internal (exists = true):
   - Extract userId from the result
   - Call `createInternalNotification` with appropriate parameters
   - Skip email sending
4. If external (exists = false):
   - Send email using existing `sendMail` logic
5. Log all routing decisions and outcomes

### Existing Helper: getUserByEmail

**Location**: `app/actions/internal-notifications.ts`

**Interface**:
```typescript
async function getUserByEmail(email: string): Promise<{
  exists: boolean
  userId: string | null
  user: any | null
}>
```

**Usage**: Called for each nominee to determine if they are an internal user.

### Existing Helper: createInternalNotification

**Location**: `app/actions/internal-notifications.ts`

**Interface**:
```typescript
async function createInternalNotification({
  userId: string
  title: string
  message: string
  type: "invitation_received" | "role_assigned" | "access_granted" | "access_request" | "system" | "alert"
  data?: Record<string, any>
}): Promise<{ success: boolean; data?: any; error?: string }>
```

**Usage**: Called for internal nominees to create in-app notifications. We'll use type "access_granted" as it semantically matches the notification purpose.

### Notification Types

**In-App Notification Structure**:
```typescript
{
  user_id: string           // Internal nominee's user ID
  title: string             // e.g., "New Debt/Loan Added"
  message: string           // e.g., "John Doe has added a debt/loan titled 'Car Loan'"
  type: "access_granted"    // Semantic type for finance updates
  is_read: false
  data: {
    itemType: string        // e.g., "debt/loan"
    itemTitle: string       // e.g., "Car Loan"
    action: string          // "added" or "updated"
    category: string        // "Finance" or "Financial Planning"
    viewUrl: string         // Dashboard path to view the item
    ownerName: string       // Name of the user who made the update
  }
  created_at: string        // ISO timestamp
}
```

**Email Notification** (unchanged for external nominees):
- Subject: `${userName} has ${action} a ${itemType} on Legacy Keeper`
- Body: HTML email with item details and view link
- Recipient: External nominee's email address

## Data Models

### Existing Collections Used

**nominees** collection:
- `user_id`: Owner's user ID
- `email`: Nominee's email address
- `name`: Nominee's name
- `status`: "accepted" | "pending" | "rejected"
- `access_level`: "immediate" | "legacy_protocol"
- `access_categories`: JSON array of category strings

**users** collection:
- `id`: User ID
- `email`: User email (unique)
- `name`: User name

**internal_notifications** collection:
- `user_id`: Recipient user ID
- `title`: Notification title
- `message`: Notification message
- `type`: Notification type enum
- `is_read`: Boolean flag
- `data`: JSON string with additional data
- `created_at`: Timestamp

### No Schema Changes Required

This feature uses existing collections and does not require any database schema modifications.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified the following redundancies:
- **4.3 is redundant with 4.2**: Both test that nominees without category access don't receive notifications
- **2.4 and 3.3 are inverses of 2.1 and 3.1**: Testing that internal nominees get in-app notifications implies they don't get emails, and vice versa for external nominees
- **1.1, 1.2, and 1.3 can be combined**: These all relate to the user detection and classification process

After consolidation, the following properties provide comprehensive, non-redundant coverage:

### Property 1: Internal Nominee Detection and Routing

*For any* set of nominees with immediate access to a category, when a finance or financial planning update occurs, each nominee whose email exists in the users table should receive an in-app notification with their correct user_id, and should NOT receive an email notification.

**Validates: Requirements 1.1, 1.2, 1.3, 2.1, 2.4**

### Property 2: External Nominee Routing

*For any* set of nominees with immediate access to a category, when a finance or financial planning update occurs, each nominee whose email does NOT exist in the users table should receive an email notification and should NOT receive an in-app notification.

**Validates: Requirements 3.1, 3.3**

### Property 3: In-App Notification Structure

*For any* in-app notification created by the notification system, the notification should contain the item type, item title, action performed, view URL, owner name, and should have type "access_granted".

**Validates: Requirements 2.2, 2.3**

### Property 4: Email Notification Structure

*For any* email notification sent to external nominees, the email should contain the item type, item title, action performed, and a view link in both subject and body.

**Validates: Requirements 3.2**

### Property 5: Access Level Filtering

*For any* nominee without immediate access level, when a finance or financial planning update occurs, that nominee should NOT receive any notification (neither email nor in-app).

**Validates: Requirements 4.1**

### Property 6: Category Access Filtering

*For any* nominee whose access_categories does not include the update's category, when a finance or financial planning update occurs, that nominee should NOT receive any notification (neither email nor in-app).

**Validates: Requirements 4.2, 4.3**

### Property 7: Email Failure Resilience

*For any* set of nominees where sending email to one nominee fails, the notification system should continue processing remaining nominees and successfully notify them according to their internal/external status.

**Validates: Requirements 5.1**

### Property 8: In-App Notification Failure Resilience

*For any* set of nominees where creating an in-app notification for one nominee fails, the notification system should continue processing remaining nominees and successfully notify them according to their internal/external status.

**Validates: Requirements 5.2**

### Property 9: Non-Interference with Main Workflow

*For any* error that occurs during notification processing (email failure, in-app notification failure, or database error), the notification system should catch the error and NOT throw an exception that would prevent the calling function from completing.

**Validates: Requirements 5.3**

## Error Handling

### Error Categories

1. **User Lookup Errors**: If `getUserByEmail` fails for a nominee
   - Log the error with nominee email
   - Treat as external nominee (fallback to email)
   - Continue processing other nominees

2. **In-App Notification Errors**: If `createInternalNotification` fails
   - Log the error with user ID and details
   - Do NOT send fallback email (avoid duplicate notifications)
   - Continue processing other nominees

3. **Email Sending Errors**: If `sendMail` fails
   - Log the error with recipient email and error message
   - Continue processing other nominees

4. **Database Query Errors**: If nominee lookup or user lookup fails
   - Log the error
   - Return early from function (cannot proceed without nominee data)
   - Do NOT throw exception to calling code

### Error Logging Strategy

All errors should be logged with:
- Timestamp (automatic via console.log)
- Error type (user lookup, notification creation, email sending)
- Affected nominee/user identifier
- Error message and stack trace
- Context (item type, action, category)

### Graceful Degradation

The notification system is non-critical to the main workflow. All errors are caught and logged, but never propagated to the calling code. This ensures that:
- Finance/financial planning updates always succeed
- Partial notification delivery is acceptable
- System remains resilient to transient failures

## Testing Strategy

### Dual Testing Approach

This feature requires both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples of internal vs external nominee routing
- Edge cases (empty nominee lists, missing fields, malformed data)
- Error conditions (database failures, email failures, notification creation failures)
- Integration between components

**Property Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Verification of correctness properties defined above

### Property-Based Testing Configuration

**Library**: Use `fast-check` for TypeScript/JavaScript property-based testing

**Configuration**:
- Minimum 100 iterations per property test
- Each test must reference its design document property using a comment tag
- Tag format: `// Feature: internal-nominee-notification-optimization, Property {number}: {property_text}`

**Test Structure**:
Each correctness property (1-9) must be implemented as a single property-based test that:
1. Generates random test data (nominees, user data, notification configs)
2. Executes the notification system
3. Verifies the property holds for the generated data
4. Includes the property reference tag in a comment

### Unit Test Coverage

**Test Cases**:
1. Internal nominee receives in-app notification (example)
2. External nominee receives email notification (example)
3. Mixed internal/external nominees receive correct notification types (example)
4. Nominee without immediate access receives no notification (edge case)
5. Nominee without category access receives no notification (edge case)
6. Empty nominee list completes without error (edge case)
7. Email failure doesn't stop other notifications (error condition)
8. In-app notification failure doesn't stop other notifications (error condition)
9. Database error is caught and logged (error condition)
10. getUserByEmail failure falls back to email (error condition)

### Integration Testing

**Test Scenarios**:
1. End-to-end flow: Add debt/loan → verify internal nominee gets in-app notification
2. End-to-end flow: Add debt/loan → verify external nominee gets email
3. End-to-end flow: Update insurance → verify only nominees with Finance access are notified
4. Verify in-app notifications appear in dashboard
5. Verify email content matches expected format

### Mocking Strategy

For unit and property tests:
- Mock `getUserByEmail` to control internal/external classification
- Mock `createInternalNotification` to verify calls and simulate failures
- Mock `sendMail` to verify calls and simulate failures
- Mock PocketBase client for database operations

For integration tests:
- Use test database with real PocketBase instance
- Use email capture service (e.g., MailHog) instead of real SMTP
- Create real test users and nominees

### Test Data Generation

For property-based tests, generate:
- Random nominee lists (0-20 nominees)
- Random mix of internal/external emails
- Random access levels (immediate, legacy_protocol)
- Random access categories (Finance, Financial Planning, Family, combinations)
- Random notification configs (all item types, both actions)
- Random failure scenarios (email failures, notification failures)

### Success Criteria

Tests pass when:
- All unit tests pass (100% of test cases)
- All property tests pass with 100 iterations each
- Integration tests verify end-to-end behavior
- Code coverage ≥ 90% for modified functions
- No regressions in existing notification behavior
