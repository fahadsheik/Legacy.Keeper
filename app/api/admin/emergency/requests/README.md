# Admin Emergency Requests API

## Endpoint

`GET /api/admin/emergency/requests`

## Description

Fetches all emergency requests from the database for admin review. Requests are ordered by urgency (time_remaining_minutes ascending).

## Authentication & Authorization

- **Authentication**: Requires valid Supabase session (returns 401 if not authenticated)
- **Authorization**: Requires admin role with emergency permissions (returns 403 if insufficient permissions)

## Query Parameters

Optional filters:
- `status`: Filter by request status (e.g., "Pending", "In Review", "Verified", "Approved", "Rejected")
- `priority`: Filter by priority level (e.g., "Urgent", "High", "Normal")
- `verification_status`: Filter by verification status (e.g., "Pending", "In Review", "Verified", "Rejected")

## Response

### Success (200)
```json
{
  "requests": [
    {
      "id": "uuid",
      "requester_name": "string",
      "requester_email": "string",
      "requester_phone": "string",
      "account_owner_name": "string",
      "request_type": "string",
      "verification_status": "string",
      "priority": "string",
      "status": "string",
      "submitted_at": "timestamp",
      "sla_deadline": "timestamp",
      "time_remaining_minutes": "number",
      "documents_provided": "number",
      ...
    }
  ]
}
```

### Error Responses

- **401 Unauthorized**: User is not authenticated
- **403 Forbidden**: User does not have admin permissions for emergency requests
- **500 Internal Server Error**: Database error occurred

## Implementation Details

### Requirements Covered

- **4.1**: Authentication check implemented
- **4.2**: Returns 401 if not authenticated
- **4.3**: Returns 403 if not admin with emergency permissions
- **4.4**: Orders by time_remaining_minutes ASC (most urgent first) with optional filtering
- **4.5**: Uses generated column time_remaining_minutes from database
- **4.6**: Returns 500 on database errors
- **4.7**: Returns 200 with requests array on success

### Property-Based Tests

The endpoint includes comprehensive property-based tests in `route.test.ts`:

#### Property 8: Request Ordering by SLA
Validates that requests are always ordered by time_remaining_minutes in ascending order (most urgent first).

#### Property 9: Time Remaining Calculation
Validates that time_remaining_minutes equals (sla_deadline - current_time) in minutes and is recalculated on each query.

#### Property 9 (Edge Case): Negative Time Remaining
Validates that requests with past SLA deadlines have negative time_remaining_minutes.

### Running Tests

**Prerequisites:**
- Supabase environment must be configured with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Emergency requests table must exist in the database

**Run tests:**
```bash
npm test -- app/api/admin/emergency/requests/route.test.ts --run
```

**Note:** Tests require a live Supabase connection and will create/delete test data in the emergency_requests table.

## Usage Example

```typescript
// Fetch all emergency requests
const response = await fetch('/api/admin/emergency/requests', {
  headers: {
    'Authorization': 'Bearer <token>'
  }
});

const { requests } = await response.json();

// Fetch with filters
const filteredResponse = await fetch(
  '/api/admin/emergency/requests?status=Pending&priority=Urgent',
  {
    headers: {
      'Authorization': 'Bearer <token>'
    }
  }
);

const { requests: urgentPending } = await filteredResponse.json();
```

## Database Schema

The endpoint queries the `emergency_requests` table which includes a generated column:

```sql
time_remaining_minutes INTEGER GENERATED ALWAYS AS (
  EXTRACT(EPOCH FROM (sla_deadline - NOW())) / 60
) STORED
```

This ensures time_remaining_minutes is always up-to-date and calculated at query time.
