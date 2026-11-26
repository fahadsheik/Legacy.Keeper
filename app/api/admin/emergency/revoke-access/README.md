# Manual Emergency Access Revocation API

## Endpoint

`POST /api/admin/emergency/revoke-access`

## Description

Allows administrators to manually revoke an active emergency access grant before its natural expiration. This is used when access needs to be terminated early due to security concerns, completion of the emergency situation, or other administrative reasons.

## Authentication & Authorization

- **Authentication**: Requires valid Supabase session (returns 401 if not authenticated)
- **Authorization**: Requires admin role with emergency write permissions (returns 403 if insufficient permissions)

## Request Body

```json
{
  "requestId": "uuid",
  "reason": "string (required, min 10 characters)"
}
```

### Fields

- `requestId` (required): UUID of the emergency request whose access grant should be revoked
- `reason` (required): Explanation for the manual revocation (minimum 10 characters)

## Response

### Success (200)
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "request_id": "uuid",
    "granted_by": "uuid",
    "access_level": "full",
    "granted_at": "timestamp",
    "expires_at": "timestamp",
    "revoked_at": "timestamp",
    "revoked_by": "uuid",
    "revoked_reason": "string",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Access grant revoked successfully"
}
```

### Error Responses

- **400 Bad Request**: Missing required fields (requestId or reason)
- **401 Unauthorized**: User is not authenticated
- **403 Forbidden**: User does not have admin permissions for emergency requests
- **404 Not Found**: No active access grant found for the specified request
- **500 Internal Server Error**: Database error occurred

## Functionality

When an admin manually revokes access, the system:

1. **Validates the request**
   - Checks authentication and authorization
   - Validates required fields are present

2. **Finds the active access grant**
   - Queries for grant with matching request_id
   - Ensures grant is not already revoked (revoked_at is null)

3. **Revokes the access grant**
   - Sets `revoked_at` to current timestamp
   - Sets `revoked_by` to admin user ID
   - Sets `revoked_reason` to provided reason

4. **Updates the emergency request**
   - Changes status to "Access Expired"

5. **Creates audit log entry**
   - Action: "emergency_access_revoked"
   - Resource type: "emergency_access_grant"
   - Details include revocation type: "manual_revocation"
   - Captures admin ID, IP address, and user agent

6. **Session termination** (TODO)
   - Placeholder for future implementation
   - Will terminate active sessions associated with the revoked access

## Implementation Details

### Requirements Covered

- **15.5**: Manual revocation sets revoked_at, revoked_by, and revoked_reason
- **15.6**: Creates audit log entry
- **15.7**: Session termination (placeholder - requires session management integration)

### Property-Based Tests

The endpoint includes comprehensive property-based tests in `route.test.ts`:

#### Property 23: Manual Access Revocation
Validates that manual revocation correctly:
- Sets revoked_at to current time
- Sets revoked_by to admin_id
- Sets revoked_reason to provided reason
- Creates audit log entry with action "emergency_access_revoked"
- Updates associated request status to "Access Expired"
- Preserves original grant details (granted_at, expires_at, access_level, granted_by)
- Prevents revoking already-revoked grants

### Running Tests

**Prerequisites:**
- Supabase environment must be configured with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Emergency access grants and requests tables must exist

**Run tests:**
```bash
npm test -- app/api/admin/emergency/revoke-access/route.test.ts --run
```

**Note:** Tests require a live Supabase connection and will create/delete test data.

## Usage Example

```typescript
// Revoke an active access grant
const response = await fetch('/api/admin/emergency/revoke-access', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({
    requestId: 'abc-123-def-456',
    reason: 'Security concern: suspicious activity detected on the account'
  })
});

const result = await response.json();

if (result.success) {
  console.log('Access revoked:', result.data);
} else {
  console.error('Revocation failed:', result.error);
}
```

## Security Considerations

1. **Authorization**: Only admins with emergency write permissions can revoke access
2. **Audit Trail**: All revocations are logged with admin ID, reason, IP, and user agent
3. **Idempotency**: Attempting to revoke an already-revoked grant returns 404
4. **Reason Required**: Forces admins to document why access is being revoked
5. **Immutable History**: Original grant details are preserved after revocation

## Database Schema

### Query Pattern
```sql
-- Find active grant
SELECT * FROM emergency_access_grants
WHERE request_id = $1
  AND revoked_at IS NULL

-- Revoke grant
UPDATE emergency_access_grants
SET revoked_at = NOW(),
    revoked_by = $admin_id,
    revoked_reason = $reason,
    updated_at = NOW()
WHERE id = $grant_id

-- Update request status
UPDATE emergency_requests
SET status = 'Access Expired',
    updated_at = NOW()
WHERE id = $request_id
```

## Future Enhancements

### Session Termination (Requirement 15.7)
When the session management system is implemented, this endpoint will:
- Identify all active sessions associated with the revoked access grant
- Invalidate those sessions immediately
- Prevent the user from continuing to access the account

Implementation will depend on how emergency access sessions are tracked and managed in the authentication system.

## Related Endpoints

- `GET /api/admin/emergency/requests` - List all emergency requests
- `POST /api/admin/emergency/approve` - Approve/reject emergency requests
- `GET /api/cron/expire-emergency-access` - Automatic expiration cron job
