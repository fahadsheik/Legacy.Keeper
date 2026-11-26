# Emergency Request Submission API

## Overview

This API endpoint allows users, nominees, or family members to submit emergency access requests when an account owner has passed away or is incapacitated. The endpoint is **public-facing** and does not require authentication.

## Endpoint

```
POST /api/emergency/submit
```

## Request Body

```typescript
{
  requester_name: string          // Required
  requester_email: string         // Required, must be valid email
  requester_phone?: string        // Optional, validated if provided
  requester_relationship: string  // Optional
  account_owner_name: string      // Required
  account_owner_email?: string    // Optional, must be valid email if provided
  request_type: string            // Required, one of: 'Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'
  reason?: string                 // Optional
  documents?: Array<{             // Optional
    id: string
    name: string
    type: string
    size: number
    storage_path: string
    uploaded_at: string
  }>
}
```

## Response

### Success (200)

```typescript
{
  success: true
  requestId: string
  message: string
}
```

### Validation Error (400)

```typescript
{
  error: 'Validation failed'
  details: {
    field?: string
    message: string
  }
}
```

### Server Error (500)

```typescript
{
  error: 'Internal server error'
}
```

## Business Logic

### Priority Calculation

The system automatically calculates priority based on the request type:

- **Urgent** (2-hour SLA): Death Certificate, Accident
- **High** (4-hour SLA): Medical Emergency
- **Normal** (8-hour SLA): Legal Authorization, Other

### SLA Deadline Calculation

SLA deadlines are calculated from the submission time:

- **Urgent**: submitted_at + 2 hours
- **High**: submitted_at + 4 hours
- **Normal**: submitted_at + 8 hours

### Account Owner Lookup

If `account_owner_email` is provided, the system attempts to find the corresponding user in the database and links the request to that user's account.

### Admin Notifications

Upon successful submission, the system:

1. Queries all active admins with emergency access permissions
2. Creates internal notifications for each admin
3. Sends an email to the operations team with request details

**Note**: Notification failures do not cause the request submission to fail.

## Validation Rules

### Required Fields

- `requester_name`
- `requester_email`
- `account_owner_name`
- `request_type`

### Email Validation

- Must match format: `[text]@[domain].[tld]`
- Applied to both `requester_email` and `account_owner_email`

### Phone Validation

- Must contain at least 10 digits
- Allows spaces, dashes, parentheses, and plus signs
- Only validated if provided

### Request Type Validation

Must be one of:
- Death Certificate
- Medical Emergency
- Legal Authorization
- Accident
- Other

## Database Operations

The endpoint uses the **service role client** to bypass Row Level Security (RLS) policies, as this is a public endpoint.

### Tables Modified

1. **emergency_requests**: Creates new request record with:
   - Status: 'Pending'
   - Verification Status: 'Pending'
   - Calculated priority and SLA deadline
   - Document metadata (if provided)

2. **internal_notifications** (if exists): Creates notifications for admins

## Email Notifications

### Operations Team Email

Sent to: `OPERATIONS_TEAM_EMAIL` or `SMTP_FROM` environment variable

Includes:
- Priority level
- Request type
- Requester information
- Account owner information
- Submission timestamp
- SLA deadline
- Link to admin dashboard

## Testing

### Property-Based Tests

The endpoint includes comprehensive property-based tests using `fast-check`:

- **Property 10**: Form validation rejection for missing/invalid fields
- **Property 11**: Priority calculation based on request type
- **Property 12**: SLA deadline calculation
- **Property 13**: Document metadata storage
- **Property 16**: Admin notification creation
- **Property 17**: Operations team email notification

All tests run with minimum 100 iterations.

### Unit Tests

- Email format validation
- Phone format validation
- Priority calculation logic
- Request type validation

## Environment Variables

Required:
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for database access
- `SMTP_HOST`: SMTP server host
- `SMTP_PORT`: SMTP server port
- `SMTP_USER`: SMTP username
- `SMTP_PASS`: SMTP password
- `SMTP_FROM`: Default sender email

Optional:
- `OPERATIONS_TEAM_EMAIL`: Operations team email (defaults to SMTP_FROM)
- `NEXT_PUBLIC_APP_URL`: Application URL for dashboard links (defaults to localhost:3000)

## Error Handling

The endpoint implements graceful error handling:

1. **Validation errors**: Return 400 with specific error details
2. **Database errors**: Return 500 and log error
3. **Notification failures**: Log error but don't fail request
4. **Email failures**: Log error but don't fail request

This ensures that the core functionality (creating the emergency request) succeeds even if auxiliary operations fail.

## Security Considerations

1. **No Authentication Required**: This is intentional for emergency situations
2. **Service Role Access**: Uses service role to bypass RLS for public access
3. **Input Validation**: All inputs are validated before database insertion
4. **Email Validation**: Prevents injection attacks through email fields
5. **Rate Limiting**: Should be implemented at the infrastructure level (not in code)

## Future Enhancements

1. Add rate limiting per IP address
2. Implement CAPTCHA to prevent spam
3. Add SMS notifications for urgent requests
4. Implement document upload directly through this endpoint
5. Add webhook support for external integrations
