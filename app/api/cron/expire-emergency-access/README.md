# Emergency Access Expiration Cron Job

## Endpoint

`GET /api/cron/expire-emergency-access`

## Description

Scheduled background job that automatically expires emergency access grants when their expiration time has passed. This job should be configured to run every 5 minutes via a cron scheduler (e.g., Vercel Cron, GitHub Actions, or external cron service).

## Authentication

- **Cron Secret**: Requires `Authorization: Bearer <CRON_SECRET>` header (returns 401 if invalid or missing)
- The `CRON_SECRET` environment variable must be set and match the authorization header

## Functionality

For each expired access grant (where `current_time > expires_at` and `revoked_at is null`), the job:

1. **Marks the grant as revoked**
   - Sets `revoked_at` to current timestamp
   - Sets `revoked_reason` to "Access grant expired automatically"

2. **Updates the associated emergency request**
   - Changes status to "Access Expired"

3. **Sends email notification to requester**
   - Notifies that their emergency access has expired
   - Includes expiration timestamp and account owner information

4. **Creates audit log entry**
   - Action: "emergency_access_revoked"
   - Resource type: "emergency_access_grant"
   - Details include revocation type: "automatic_expiration"

## Response

### Success (200)
```json
{
  "success": true,
  "expiredCount": 3,
  "totalExpired": 3,
  "errors": undefined
}
```

### Partial Success (200 with errors)
```json
{
  "success": true,
  "expiredCount": 2,
  "totalExpired": 3,
  "errors": [
    "Grant abc-123: Failed to send email"
  ]
}
```

### Error Responses

- **401 Unauthorized**: Invalid or missing cron secret
- **500 Internal Server Error**: Failed to fetch expired grants or critical error

## Implementation Details

### Requirements Covered

- **15.1**: Scheduled job runs every 5 minutes (configured externally)
- **15.2**: Queries grants where current_time > expires_at and revoked_at is null
- **15.3**: Updates request status to "Access Expired"
- **15.4**: Sends email notification to requester
- **14.5**: Creates audit log entry with action "emergency_access_revoked"

### Property-Based Tests

The endpoint includes comprehensive property-based tests in `route.test.ts`:

#### Property 22: Access Grant Expiration
Validates that expired grants are correctly processed:
- Grant is marked as revoked with appropriate reason
- Associated request status is updated to "Access Expired"
- Audit log entry is created with correct structure
- Only processes grants that are expired and not already revoked
- Does not process grants that haven't expired yet

### Running Tests

**Prerequisites:**
- Supabase environment must be configured with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Emergency access grants and requests tables must exist

**Run tests:**
```bash
npm test -- app/api/cron/expire-emergency-access/route.test.ts --run
```

**Note:** Tests require a live Supabase connection and will create/delete test data.

## Cron Configuration

### Vercel Cron (vercel.json)
```json
{
  "crons": [
    {
      "path": "/api/cron/expire-emergency-access",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

### GitHub Actions (.github/workflows/expire-access.yml)
```yaml
name: Expire Emergency Access
on:
  schedule:
    - cron: '*/5 * * * *'
jobs:
  expire:
    runs-on: ubuntu-latest
    steps:
      - name: Call expiration endpoint
        run: |
          curl -X GET https://your-domain.com/api/cron/expire-emergency-access \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

### External Cron Service
Configure your cron service to make a GET request every 5 minutes:
```bash
curl -X GET https://your-domain.com/api/cron/expire-emergency-access \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## Environment Variables

Required:
- `CRON_SECRET`: Secret token for authenticating cron requests
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for bypassing RLS)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: Email configuration

## Email Template

The expiration notification email includes:
- Legacy Keeper branding
- Requester name
- Account owner name
- Expiration timestamp
- Instructions for requesting new access if needed

## Error Handling

- Email failures are logged but don't stop the expiration process
- Audit log failures are logged but don't stop the expiration process
- Individual grant processing errors are collected and returned in the response
- The job continues processing remaining grants even if some fail

## Database Schema

Queries the `emergency_access_grants` table:
```sql
SELECT * FROM emergency_access_grants
WHERE expires_at < NOW()
  AND revoked_at IS NULL
```

Updates both `emergency_access_grants` and `emergency_requests` tables.
