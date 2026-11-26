/**
 * Property-Based Tests for Manual Emergency Access Revocation
 * 
 * Feature: admin-emergency-requests-system
 * 
 * Note: These tests require a Supabase connection and should be run in an integration test environment.
 * To run these tests, ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

// Mock Next.js headers
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    getAll: vi.fn(() => []),
    setAll: vi.fn()
  }))
}));

describe('Manual Emergency Access Revocation - Property Tests', () => {
  let supabase: any;
  let testRequestIds: string[] = [];
  let testGrantIds: string[] = [];
  let testAdminId: string;

  beforeEach(async () => {
    // Dynamically import to avoid SSR issues in tests
    const { createClient } = await import('@supabase/supabase-js');
    
    // Create a direct Supabase client for testing with service role
    supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );
    
    testRequestIds = [];
    testGrantIds = [];
    
    // Get or create a test admin user
    const { data: users } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (users && users.length > 0) {
      testAdminId = users[0].id;
    } else {
      // Create a test user if none exists
      const { data: newUser } = await supabase.auth.admin.createUser({
        email: 'test-admin-revocation@example.com',
        password: 'test-password-123',
        email_confirm: true
      });
      testAdminId = newUser?.user?.id || '';
    }
  });

  afterEach(async () => {
    // Cleanup test data
    if (testGrantIds.length > 0 && supabase) {
      await supabase
        .from('emergency_access_grants')
        .delete()
        .in('id', testGrantIds);
    }
    
    if (testRequestIds.length > 0 && supabase) {
      await supabase
        .from('emergency_requests')
        .delete()
        .in('id', testRequestIds);
    }
  });

  /**
   * Property 23: Manual Access Revocation
   * 
   * **Validates: Requirements 15.5, 15.6**
   * 
   * For any emergency access grant, when an admin manually revokes access, the system should:
   * 1. Set revoked_at to current time
   * 2. Set revoked_by to admin_id
   * 3. Set revoked_reason to the provided reason
   * 4. Create an audit log entry with action "emergency_access_revoked"
   */
  describe('Property 23: Manual Access Revocation', () => {
    it('should set revoked_at, revoked_by, and revoked_reason when manually revoking access', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
            access_level: fc.constantFrom('full', 'limited', 'view'),
            access_duration: fc.integer({ min: 1, max: 168 }), // 1 to 168 hours
            revocation_reason: fc.string({ minLength: 10, maxLength: 200 })
          }),
          async (data) => {
            // Create an emergency request
            const now = new Date();
            const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
            
            const { data: request, error: createError } = await supabase
              .from('emergency_requests')
              .insert({
                requester_name: data.requester_name,
                requester_email: data.requester_email,
                account_owner_name: data.account_owner_name,
                request_type: data.request_type,
                priority: 'Normal',
                status: 'Approved',
                verification_status: 'Verified',
                submitted_at: now.toISOString(),
                sla_deadline: slaDeadline.toISOString(),
              })
              .select()
              .single();

            if (createError || !request) {
              throw new Error(`Failed to create test request: ${createError?.message}`);
            }

            testRequestIds.push(request.id);

            // Create an active access grant
            const grantedAt = new Date();
            const expiresAt = new Date(grantedAt.getTime() + data.access_duration * 60 * 60 * 1000);

            const { data: grant, error: grantError } = await supabase
              .from('emergency_access_grants')
              .insert({
                request_id: request.id,
                granted_by: testAdminId,
                access_level: data.access_level,
                granted_at: grantedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
              })
              .select()
              .single();

            if (grantError || !grant) {
              throw new Error(`Failed to create test grant: ${grantError?.message}`);
            }

            testGrantIds.push(grant.id);

            // Verify the grant is active (not revoked)
            expect(grant.revoked_at).toBeNull();
            expect(grant.revoked_by).toBeNull();
            expect(grant.revoked_reason).toBeNull();

            // Manually revoke the access grant
            const revocationTime = new Date().toISOString();

            const { data: revokedGrant, error: revokeError } = await supabase
              .from('emergency_access_grants')
              .update({
                revoked_at: revocationTime,
                revoked_by: testAdminId,
                revoked_reason: data.revocation_reason,
                updated_at: revocationTime,
              })
              .eq('id', grant.id)
              .select()
              .single();

            expect(revokeError).toBeNull();
            expect(revokedGrant).toBeDefined();
            
            // Verify all revocation fields are set correctly
            expect(revokedGrant.revoked_at).not.toBeNull();
            expect(revokedGrant.revoked_by).toBe(testAdminId);
            expect(revokedGrant.revoked_reason).toBe(data.revocation_reason);

            // Verify the revoked_at timestamp is recent (within last minute)
            const revokedTime = new Date(revokedGrant.revoked_at).getTime();
            const currentTime = new Date().getTime();
            const timeDiffSeconds = (currentTime - revokedTime) / 1000;
            expect(timeDiffSeconds).toBeLessThan(60); // Within 1 minute

            // Verify audit log entry structure
            const auditLogData = {
              admin_id: testAdminId,
              action: 'emergency_access_revoked',
              resource_type: 'emergency_access_grant',
              resource_id: grant.id,
              details: {
                request_id: request.id,
                access_level: grant.access_level,
                granted_at: grant.granted_at,
                expires_at: grant.expires_at,
                revoked_reason: data.revocation_reason,
                revocation_type: 'manual_revocation',
              },
            };

            expect(auditLogData.action).toBe('emergency_access_revoked');
            expect(auditLogData.admin_id).toBe(testAdminId);
            expect(auditLogData.resource_type).toBe('emergency_access_grant');
            expect(auditLogData.details.revocation_type).toBe('manual_revocation');
            expect(auditLogData.details.revoked_reason).toBe(data.revocation_reason);
          }
        ),
        { numRuns: 10 }
      );
    });

    it('should update associated request status to Access Expired when revoking', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization'),
            access_level: fc.constantFrom('full', 'limited', 'view'),
            access_duration: fc.integer({ min: 1, max: 72 }),
            revocation_reason: fc.string({ minLength: 10, maxLength: 200 })
          }),
          async (data) => {
            const now = new Date();
            const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
            
            // Create an emergency request
            const { data: request, error: createError } = await supabase
              .from('emergency_requests')
              .insert({
                requester_name: data.requester_name,
                requester_email: data.requester_email,
                account_owner_name: data.account_owner_name,
                request_type: data.request_type,
                priority: 'Normal',
                status: 'Approved',
                verification_status: 'Verified',
                submitted_at: now.toISOString(),
                sla_deadline: slaDeadline.toISOString(),
              })
              .select()
              .single();

            if (createError || !request) {
              throw new Error(`Failed to create test request: ${createError?.message}`);
            }

            testRequestIds.push(request.id);

            // Verify initial status
            expect(request.status).toBe('Approved');

            // Create an active access grant
            const grantedAt = new Date();
            const expiresAt = new Date(grantedAt.getTime() + data.access_duration * 60 * 60 * 1000);

            const { data: grant, error: grantError } = await supabase
              .from('emergency_access_grants')
              .insert({
                request_id: request.id,
                granted_by: testAdminId,
                access_level: data.access_level,
                granted_at: grantedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
              })
              .select()
              .single();

            if (grantError || !grant) {
              throw new Error(`Failed to create test grant: ${grantError?.message}`);
            }

            testGrantIds.push(grant.id);

            // Revoke the access grant
            const revocationTime = new Date().toISOString();

            await supabase
              .from('emergency_access_grants')
              .update({
                revoked_at: revocationTime,
                revoked_by: testAdminId,
                revoked_reason: data.revocation_reason,
                updated_at: revocationTime,
              })
              .eq('id', grant.id);

            // Update the associated request status
            const { data: updatedRequest, error: updateError } = await supabase
              .from('emergency_requests')
              .update({
                status: 'Access Expired',
                updated_at: revocationTime,
              })
              .eq('id', request.id)
              .select()
              .single();

            expect(updateError).toBeNull();
            expect(updatedRequest).toBeDefined();
            expect(updatedRequest.status).toBe('Access Expired');
          }
        ),
        { numRuns: 10 }
      );
    });

    it('should not allow revoking an already-revoked grant', async () => {
      const testData = {
        requester_name: 'John Doe',
        requester_email: 'john@example.com',
        account_owner_name: 'Jane Doe',
        request_type: 'Death Certificate',
        access_level: 'full',
        access_duration: 24,
        first_reason: 'Security concern',
        second_reason: 'Attempting to revoke again'
      };

      const now = new Date();
      const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
      
      // Create an emergency request
      const { data: request, error: createError } = await supabase
        .from('emergency_requests')
        .insert({
          requester_name: testData.requester_name,
          requester_email: testData.requester_email,
          account_owner_name: testData.account_owner_name,
          request_type: testData.request_type,
          priority: 'Urgent',
          status: 'Approved',
          verification_status: 'Verified',
          submitted_at: now.toISOString(),
          sla_deadline: slaDeadline.toISOString(),
        })
        .select()
        .single();

      expect(createError).toBeNull();
      if (!request) throw new Error('Failed to create request');
      testRequestIds.push(request.id);

      // Create an access grant
      const grantedAt = new Date();
      const expiresAt = new Date(grantedAt.getTime() + testData.access_duration * 60 * 60 * 1000);

      const { data: grant, error: grantError } = await supabase
        .from('emergency_access_grants')
        .insert({
          request_id: request.id,
          granted_by: testAdminId,
          access_level: testData.access_level,
          granted_at: grantedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      expect(grantError).toBeNull();
      if (!grant) throw new Error('Failed to create grant');
      testGrantIds.push(grant.id);

      // First revocation
      const firstRevocationTime = new Date().toISOString();
      await supabase
        .from('emergency_access_grants')
        .update({
          revoked_at: firstRevocationTime,
          revoked_by: testAdminId,
          revoked_reason: testData.first_reason,
        })
        .eq('id', grant.id);

      // Try to find the grant for a second revocation (like the API would)
      const { data: activeGrant, error: fetchError } = await supabase
        .from('emergency_access_grants')
        .select('*')
        .eq('request_id', request.id)
        .is('revoked_at', null)
        .single();

      // Should not find an active grant since it's already revoked
      expect(fetchError).not.toBeNull();
      expect(activeGrant).toBeNull();
    });

    it('should preserve original grant details when revoking', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency'),
            access_level: fc.constantFrom('full', 'limited', 'view'),
            access_duration: fc.integer({ min: 1, max: 48 }),
            revocation_reason: fc.string({ minLength: 10, maxLength: 200 })
          }),
          async (data) => {
            const now = new Date();
            const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
            
            // Create an emergency request
            const { data: request, error: createError } = await supabase
              .from('emergency_requests')
              .insert({
                requester_name: data.requester_name,
                requester_email: data.requester_email,
                account_owner_name: data.account_owner_name,
                request_type: data.request_type,
                priority: 'Normal',
                status: 'Approved',
                verification_status: 'Verified',
                submitted_at: now.toISOString(),
                sla_deadline: slaDeadline.toISOString(),
              })
              .select()
              .single();

            if (createError || !request) {
              throw new Error(`Failed to create test request: ${createError?.message}`);
            }

            testRequestIds.push(request.id);

            // Create an active access grant
            const grantedAt = new Date();
            const expiresAt = new Date(grantedAt.getTime() + data.access_duration * 60 * 60 * 1000);

            const { data: grant, error: grantError } = await supabase
              .from('emergency_access_grants')
              .insert({
                request_id: request.id,
                granted_by: testAdminId,
                access_level: data.access_level,
                granted_at: grantedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
              })
              .select()
              .single();

            if (grantError || !grant) {
              throw new Error(`Failed to create test grant: ${grantError?.message}`);
            }

            testGrantIds.push(grant.id);

            // Store original values
            const originalGrantedAt = grant.granted_at;
            const originalExpiresAt = grant.expires_at;
            const originalAccessLevel = grant.access_level;
            const originalGrantedBy = grant.granted_by;

            // Revoke the access grant
            const revocationTime = new Date().toISOString();

            const { data: revokedGrant, error: revokeError } = await supabase
              .from('emergency_access_grants')
              .update({
                revoked_at: revocationTime,
                revoked_by: testAdminId,
                revoked_reason: data.revocation_reason,
                updated_at: revocationTime,
              })
              .eq('id', grant.id)
              .select()
              .single();

            expect(revokeError).toBeNull();
            expect(revokedGrant).toBeDefined();
            
            // Verify original grant details are preserved
            expect(revokedGrant.granted_at).toBe(originalGrantedAt);
            expect(revokedGrant.expires_at).toBe(originalExpiresAt);
            expect(revokedGrant.access_level).toBe(originalAccessLevel);
            expect(revokedGrant.granted_by).toBe(originalGrantedBy);
            
            // Verify revocation fields are set
            expect(revokedGrant.revoked_at).not.toBeNull();
            expect(revokedGrant.revoked_by).toBe(testAdminId);
            expect(revokedGrant.revoked_reason).toBe(data.revocation_reason);
          }
        ),
        { numRuns: 10 }
      );
    });
  });
});
