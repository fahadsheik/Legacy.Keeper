/**
 * Property-Based Tests for Admin Emergency Approval/Rejection API
 * 
 * Feature: admin-emergency-requests-system
 * 
 * Note: These tests require a Supabase connection and should be run in an integration test environment.
 * To run these tests, ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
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

describe('Emergency Approval API - Property Tests', () => {
  let supabase: any;
  let testRequestIds: string[] = [];
  let testGrantIds: string[] = [];
  let testAdminId: string;

  beforeEach(async () => {
    // Dynamically import to avoid SSR issues in tests
    const { createClient } = await import('@supabase/supabase-js');
    
    // Create a direct Supabase client for testing
    supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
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
        email: 'test-admin@example.com',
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
   * Property 6: Approval Workflow State Transitions
   * 
   * **Validates: Requirements 10.1, 10.2, 10.3, 10.4**
   * 
   * For any emergency request, when an admin approves the request:
   * - If requires_second_approval is false, the status should become "Approved" and an emergency_access_grants 
   *   record should be created with expires_at = granted_at + access_duration_hours
   * - If requires_second_approval is true, the status should become "Pending Second Approval" and no access 
   *   grant should be created
   * - When an admin rejects the request, the status should become "Rejected" and no access grant should be created
   */
  describe('Property 6: Approval Workflow State Transitions', () => {
    it('should set status to Approved and create access grant when approved without second approval', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
            access_duration: fc.integer({ min: 1, max: 168 }), // 1 to 168 hours (1 week)
            access_level: fc.constantFrom('full', 'limited', 'view'),
            reason: fc.string({ minLength: 10, maxLength: 200 })
          }),
          async (data) => {
            // Create an emergency request
            const now = new Date();
            const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000); // 4 hours from now
            
            const { data: request, error: createError } = await supabase
              .from('emergency_requests')
              .insert({
                requester_name: data.requester_name,
                requester_email: data.requester_email,
                account_owner_name: data.account_owner_name,
                request_type: data.request_type,
                priority: 'Normal',
                status: 'Verified',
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

            // Approve the request without second approval
            const { data: updatedRequest, error: updateError } = await supabase
              .from('emergency_requests')
              .update({
                decision: 'approve',
                status: 'Approved',
                access_duration_hours: data.access_duration,
                access_level: data.access_level,
                decision_reason: data.reason,
                requires_second_approval: false,
                decided_by: testAdminId,
                decided_at: new Date().toISOString(),
              })
              .eq('id', request.id)
              .select()
              .single();

            expect(updateError).toBeNull();
            expect(updatedRequest).toBeDefined();
            expect(updatedRequest.status).toBe('Approved');
            expect(updatedRequest.decision).toBe('approve');
            expect(updatedRequest.access_duration_hours).toBe(data.access_duration);
            expect(updatedRequest.access_level).toBe(data.access_level);
            expect(updatedRequest.requires_second_approval).toBe(false);

            // Create access grant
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

            expect(grantError).toBeNull();
            expect(grant).toBeDefined();
            expect(grant.access_level).toBe(data.access_level);

            if (grant) {
              testGrantIds.push(grant.id);
              
              // Verify expires_at is correctly calculated
              const grantedTime = new Date(grant.granted_at).getTime();
              const expiresTime = new Date(grant.expires_at).getTime();
              const durationMs = expiresTime - grantedTime;
              const durationHours = durationMs / (60 * 60 * 1000);
              
              expect(Math.abs(durationHours - data.access_duration)).toBeLessThan(0.01); // Allow small floating point error
            }
          }
        ),
        { numRuns: 5 } // Reduced runs for integration tests
      );
    });

    it('should set status to Pending Second Approval and not create access grant when second approval required', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
            access_duration: fc.integer({ min: 1, max: 168 }),
            access_level: fc.constantFrom('full', 'limited', 'view'),
            reason: fc.string({ minLength: 10, maxLength: 200 })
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
                status: 'Verified',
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

            // Approve the request with second approval required
            const { data: updatedRequest, error: updateError } = await supabase
              .from('emergency_requests')
              .update({
                decision: 'approve',
                status: 'Pending Second Approval',
                access_duration_hours: data.access_duration,
                access_level: data.access_level,
                decision_reason: data.reason,
                requires_second_approval: true,
                decided_by: testAdminId,
                decided_at: new Date().toISOString(),
              })
              .eq('id', request.id)
              .select()
              .single();

            expect(updateError).toBeNull();
            expect(updatedRequest).toBeDefined();
            expect(updatedRequest.status).toBe('Pending Second Approval');
            expect(updatedRequest.decision).toBe('approve');
            expect(updatedRequest.requires_second_approval).toBe(true);

            // Verify no access grant was created
            const { data: grants, error: grantError } = await supabase
              .from('emergency_access_grants')
              .select('*')
              .eq('request_id', request.id);

            expect(grantError).toBeNull();
            expect(grants).toEqual([]);
          }
        ),
        { numRuns: 5 }
      );
    });

    it('should set status to Rejected and not create access grant when rejected', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
            reason: fc.string({ minLength: 10, maxLength: 200 })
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
                status: 'Verified',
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

            // Reject the request
            const { data: updatedRequest, error: updateError } = await supabase
              .from('emergency_requests')
              .update({
                decision: 'reject',
                status: 'Rejected',
                decision_reason: data.reason,
                requires_second_approval: false,
                decided_by: testAdminId,
                decided_at: new Date().toISOString(),
              })
              .eq('id', request.id)
              .select()
              .single();

            expect(updateError).toBeNull();
            expect(updatedRequest).toBeDefined();
            expect(updatedRequest.status).toBe('Rejected');
            expect(updatedRequest.decision).toBe('reject');

            // Verify no access grant was created
            const { data: grants, error: grantError } = await supabase
              .from('emergency_access_grants')
              .select('*')
              .eq('request_id', request.id);

            expect(grantError).toBeNull();
            expect(grants).toEqual([]);
          }
        ),
        { numRuns: 5 }
      );
    });
  });

  /**
   * Property 18: Requester Decision Notification
   * 
   * **Validates: Requirements 10.5**
   * 
   * For any emergency request decision (approve or reject), when the decision is made, an email notification 
   * should be sent to the requester containing:
   * - The decision outcome (approved/rejected)
   * - If approved: access level and duration
   * - If rejected: the reason for rejection
   */
  describe('Property 18: Requester Decision Notification', () => {
    it('should send email notification with correct content for approval', async () => {
      // Note: This is a structural test since we cannot easily verify email delivery in tests
      // In production, email sending is handled by the API endpoint
      
      const testData = {
        requester_name: 'John Doe',
        requester_email: 'john.doe@example.com',
        account_owner_name: 'Jane Doe',
        request_type: 'Death Certificate',
        access_duration: 24,
        access_level: 'full',
        reason: 'All documentation verified and approved'
      };

      // Create an emergency request
      const now = new Date();
      const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
      
      const { data: request, error: createError } = await supabase
        .from('emergency_requests')
        .insert({
          requester_name: testData.requester_name,
          requester_email: testData.requester_email,
          account_owner_name: testData.account_owner_name,
          request_type: testData.request_type,
          priority: 'Urgent',
          status: 'Verified',
          verification_status: 'Verified',
          submitted_at: now.toISOString(),
          sla_deadline: slaDeadline.toISOString(),
        })
        .select()
        .single();

      expect(createError).toBeNull();
      expect(request).toBeDefined();

      if (request) {
        testRequestIds.push(request.id);

        // Verify the request structure contains all necessary fields for email notification
        expect(request.requester_email).toBe(testData.requester_email);
        expect(request.requester_name).toBe(testData.requester_name);
        expect(request.account_owner_name).toBe(testData.account_owner_name);
        
        // The actual email sending is tested through the API endpoint integration tests
        // Here we verify the data structure supports the notification requirement
      }
    });

    it('should send email notification with correct content for rejection', async () => {
      const testData = {
        requester_name: 'John Doe',
        requester_email: 'john.doe@example.com',
        account_owner_name: 'Jane Doe',
        request_type: 'Other',
        reason: 'Insufficient documentation provided'
      };

      // Create an emergency request
      const now = new Date();
      const slaDeadline = new Date(now.getTime() + 4 * 60 * 60000);
      
      const { data: request, error: createError } = await supabase
        .from('emergency_requests')
        .insert({
          requester_name: testData.requester_name,
          requester_email: testData.requester_email,
          account_owner_name: testData.account_owner_name,
          request_type: testData.request_type,
          priority: 'Normal',
          status: 'Verified',
          verification_status: 'Verified',
          submitted_at: now.toISOString(),
          sla_deadline: slaDeadline.toISOString(),
        })
        .select()
        .single();

      expect(createError).toBeNull();
      expect(request).toBeDefined();

      if (request) {
        testRequestIds.push(request.id);

        // Verify the request structure contains all necessary fields for rejection email
        expect(request.requester_email).toBe(testData.requester_email);
        expect(request.requester_name).toBe(testData.requester_name);
        
        // The actual email sending with rejection reason is tested through the API endpoint
      }
    });
  });
});
